const { createExpressApp } = require('./_shared/createApp');
const { ApiError, asyncHandler } = require('./_shared/errors');
const { authMiddleware, requireRole } = require('./_shared/authMiddleware');
const { tenantGuard } = require('./_shared/tenantGuard');
const { requireSubscription } = require('./_shared/subscriptionGuard');
const { safeJsonParse, toCatalystDatetime } = require('./_shared/constants');
const {
  escapeZcql,
  getCatalystApp,
  insertRow,
  unwrapRows,
  updateRow,
  zcqlQuery,
} = require('./_shared/catalystAdapter');

function mapTeam(r) {
  return {
    team_id: String(r.ROWID),
    school_id: String(r.school_id),
    teacher_id: String(r.teacher_id),
    class_grade: Number(r.class_grade),
    team_name: r.team_name,
    member_student_ids: safeJsonParse(r.member_student_ids_json, []),
    wins: Number(r.wins || 0),
    losses: Number(r.losses || 0),
  };
}

function mapGameSession(r) {
  return {
    game_session_id: String(r.ROWID),
    school_id: String(r.school_id),
    teacher_id: String(r.teacher_id),
    class_grade: Number(r.class_grade),
    game_type: r.game_type,
    match_format: r.match_format,
    sync_mode: r.sync_mode,
    participant_a_id: String(r.participant_a_id),
    participant_a_name: r.participant_a_name,
    participant_b_id: String(r.participant_b_id),
    participant_b_name: r.participant_b_name,
    scheduled_start: r.scheduled_start,
    scheduled_end: r.scheduled_end,
    score_a: Number(r.score_a || 0),
    score_b: Number(r.score_b || 0),
    current_turn: r.current_turn || 'A',
    winner_id: r.winner_id || undefined,
    status: r.status || 'LIVE',
  };
}

const app = createExpressApp((router) => {
  router.use(authMiddleware, tenantGuard);

  // GET /teams
  router.get(
    '/teams',
    requireSubscription({ allowGraceRead: true }),
    asyncHandler(async (req, res) => {
      const catalystApp = getCatalystApp(req);
      let sql = `SELECT * FROM teams WHERE school_id = '${escapeZcql(req.schoolId)}'`;
      if (req.query.class_grade) sql += ` AND class_grade = ${Number(req.query.class_grade)}`;
      sql += ' ORDER BY CREATEDTIME DESC';

      const rows = await zcqlQuery(catalystApp, sql);
      res.json({ teams: unwrapRows(rows, 'teams').map(mapTeam) });
    })
  );

  // POST /teams
  router.post(
    '/teams',
    requireRole('TEACHER', 'SCHOOL_ADMIN'),
    requireSubscription(),
    asyncHandler(async (req, res) => {
      const { class_grade, team_name, member_student_ids } = req.body || {};
      if (!class_grade || !team_name || !Array.isArray(member_student_ids)) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'class_grade, team_name, and member_student_ids[] are required.');
      }

      const catalystApp = getCatalystApp(req);
      const inserted = await insertRow(catalystApp, 'teams', {
        school_id: req.schoolId,
        teacher_id: req.auth.user_id,
        class_grade: Number(class_grade),
        team_name: String(team_name).trim(),
        member_student_ids_json: JSON.stringify(member_student_ids.map(String)),
        wins: 0,
        losses: 0,
      });

      res.status(201).json(mapTeam(inserted));
    })
  );

  // GET /games/schedule
  router.get(
    '/games/schedule',
    requireSubscription({ allowGraceRead: true }),
    asyncHandler(async (req, res) => {
      const catalystApp = getCatalystApp(req);
      let sql = `SELECT * FROM game_sessions WHERE school_id = '${escapeZcql(req.schoolId)}'`;
      if (req.query.class_grade) sql += ` AND class_grade = ${Number(req.query.class_grade)}`;
      sql += ' ORDER BY CREATEDTIME DESC';

      const rows = await zcqlQuery(catalystApp, sql);
      res.json({ sessions: unwrapRows(rows, 'game_sessions').map(mapGameSession) });
    })
  );

  // POST /games/schedule
  router.post(
    '/games/schedule',
    requireRole('TEACHER', 'SCHOOL_ADMIN'),
    requireSubscription(),
    asyncHandler(async (req, res) => {
      const {
        class_grade,
        game_type,
        match_format,
        sync_mode,
        participant_a_id,
        participant_a_name,
        participant_b_id,
        participant_b_name,
        scheduled_start,
        scheduled_end,
      } = req.body || {};

      if (sync_mode === 'LIVE' && !req.subscription?.features?.live_games_enabled) {
        throw new ApiError(
          403,
          'FEATURE_GATED',
          'Live Multiplayer (AppSail WebSockets) requires Growth or Pro plan.'
        );
      }

      if (!class_grade || !game_type || !match_format || !sync_mode || !participant_a_id || !participant_b_id) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'Missing required game session scheduling fields.');
      }

      const catalystApp = getCatalystApp(req);
      const inserted = await insertRow(catalystApp, 'game_sessions', {
        school_id: req.schoolId,
        teacher_id: req.auth.user_id,
        class_grade: Number(class_grade),
        game_type,
        match_format,
        sync_mode,
        participant_a_id: String(participant_a_id),
        participant_a_name: participant_a_name || 'Participant A',
        participant_b_id: String(participant_b_id),
        participant_b_name: participant_b_name || 'Participant B',
        scheduled_start: toCatalystDatetime(scheduled_start || new Date()),
        scheduled_end: toCatalystDatetime(scheduled_end || new Date(Date.now() + 3600 * 1000)),
        score_a: 0,
        score_b: 0,
        current_turn: 'A',
        status: 'LIVE',
      });

      res.status(201).json(mapGameSession(inserted));
    })
  );

  // POST /games/:sessionId/move (Turn-based + Live audit persistence)
  router.post(
    '/games/:sessionId/move',
    requireSubscription(),
    asyncHandler(async (req, res) => {
      const sessionId = String(req.params.sessionId);
      const { side, summary, is_correct, points_delta, actor_id, actor_name, complete_match } = req.body || {};

      if (!['A', 'B'].includes(side)) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'side must be A or B.');
      }

      const catalystApp = getCatalystApp(req);
      const rows = await zcqlQuery(
        catalystApp,
        `SELECT * FROM game_sessions WHERE ROWID = ${Number(sessionId)} AND school_id = '${escapeZcql(req.schoolId)}'`
      );
      const sessionRow = unwrapRows(rows, 'game_sessions')[0];
      if (!sessionRow) throw new ApiError(404, 'NOT_FOUND', 'Game session not found.');

      const delta = Number(points_delta || 0);
      const nextScoreA = Number(sessionRow.score_a || 0) + (side === 'A' ? delta : 0);
      const nextScoreB = Number(sessionRow.score_b || 0) + (side === 'B' ? delta : 0);
      const nextTurn = side === 'A' ? 'B' : 'A';

      const updateData = {
        ROWID: sessionRow.ROWID,
        score_a: nextScoreA,
        score_b: nextScoreB,
        current_turn: nextTurn,
      };
      if (complete_match) {
        updateData.status = 'COMPLETED';
        updateData.winner_id =
          nextScoreA >= nextScoreB ? sessionRow.participant_a_id : sessionRow.participant_b_id;
      }

      await updateRow(catalystApp, 'game_sessions', updateData);

      const moveRow = await insertRow(catalystApp, 'game_moves', {
        school_id: req.schoolId,
        game_session_id: sessionId,
        actor_id: String(actor_id || req.auth.user_id),
        actor_name: actor_name || req.auth.display_name,
        move_payload_json: JSON.stringify({ summary: summary || '', side }),
        is_correct: Boolean(is_correct),
        points_delta: delta,
      });

      const updatedSession = mapGameSession({ ...sessionRow, ...updateData });
      res.json({
        session: updatedSession,
        move: {
          move_id: String(moveRow.ROWID),
          school_id: req.schoolId,
          game_session_id: sessionId,
          actor_id: String(actor_id || req.auth.user_id),
          actor_name: actor_name || req.auth.display_name,
          summary: summary || '',
          is_correct: Boolean(is_correct),
          points_delta: delta,
          created_at: moveRow.CREATEDTIME || new Date().toISOString(),
        },
      });
    })
  );
});

module.exports = app;
