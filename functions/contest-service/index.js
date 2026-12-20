const { z } = require('zod');
const { createExpressApp } = require('./_shared/createApp');
const { ApiError, asyncHandler } = require('./_shared/errors');
const { authMiddleware, requireRole } = require('./_shared/authMiddleware');
const { tenantGuard } = require('./_shared/tenantGuard');
const { requireSubscription } = require('./_shared/subscriptionGuard');
const { safeJsonParse, toCatalystDatetime } = require('./_shared/constants');
const {
  deleteRow,
  escapeZcql,
  getCatalystApp,
  insertRow,
  unwrapRows,
  updateRow,
  zcqlQuery,
} = require('./_shared/catalystAdapter');

const questionSchema = z.object({
  class_grade: z.number().int().min(1).max(10),
  subject: z.string().trim().min(2),
  topic_taught: z.string().trim().min(2),
  question_type: z.enum(['MCQ', 'TRUE_FALSE', 'SHORT_ANSWER']),
  prompt: z.string().trim().min(5),
  options: z.array(z.string()).min(1),
  correct_answer: z.string().trim().min(1),
  marks: z.number().int().min(1).max(20).default(1),
});

function mapQuestion(r) {
  return {
    question_id: String(r.ROWID),
    school_id: String(r.school_id),
    teacher_id: String(r.teacher_id),
    class_grade: Number(r.class_grade),
    subject: r.subject,
    topic_taught: r.topic_taught,
    question_type: r.question_type,
    prompt: r.prompt,
    options: safeJsonParse(r.options_json, []),
    correct_answer: r.correct_answer,
    marks: Number(r.marks || 1),
  };
}

function mapContest(r) {
  return {
    contest_id: String(r.ROWID),
    school_id: String(r.school_id),
    teacher_id: String(r.teacher_id),
    title: r.title,
    class_grade: Number(r.class_grade),
    subject: r.subject,
    topics: safeJsonParse(r.topics_json, []),
    question_ids: safeJsonParse(r.question_ids_json, []),
    start_time: r.start_time,
    end_time: r.end_time,
    duration_minutes: Number(r.duration_minutes),
    status: r.status,
  };
}

function mapSubmission(r) {
  return {
    submission_id: String(r.ROWID),
    school_id: String(r.school_id),
    contest_id: String(r.contest_id),
    student_id: String(r.student_id),
    student_name: r.student_name,
    roll_number: r.roll_number,
    answers: safeJsonParse(r.answers_json, {}),
    score: Number(r.score || 0),
    total_marks: Number(r.total_marks || 0),
    rank: Number(r.rank || 1),
    topic_accuracy: safeJsonParse(r.topic_accuracy_json, []),
    submitted_at: r.submitted_at,
  };
}

const app = createExpressApp((router) => {
  router.use(authMiddleware, tenantGuard);

  // GET /questions
  router.get(
    '/questions',
    requireSubscription({ allowGraceRead: true }),
    asyncHandler(async (req, res) => {
      const catalystApp = getCatalystApp(req);
      let sql = `SELECT * FROM questions WHERE school_id = '${escapeZcql(req.schoolId)}'`;
      if (req.query.class_grade) sql += ` AND class_grade = ${Number(req.query.class_grade)}`;
      if (req.query.subject && req.query.subject !== 'ALL') {
        sql += ` AND subject = '${escapeZcql(req.query.subject)}'`;
      }
      if (req.query.topic_taught && req.query.topic_taught !== 'ALL') {
        sql += ` AND topic_taught = '${escapeZcql(req.query.topic_taught)}'`;
      }
      sql += ' ORDER BY CREATEDTIME DESC';

      const rows = await zcqlQuery(catalystApp, sql);
      res.json({ questions: unwrapRows(rows, 'questions').map(mapQuestion) });
    })
  );

  // POST /questions
  router.post(
    '/questions',
    requireRole('TEACHER', 'SCHOOL_ADMIN'),
    requireSubscription(),
    asyncHandler(async (req, res) => {
      const parsed = questionSchema.safeParse(req.body);
      if (!parsed.success) {
        const issue = parsed.error.issues[0];
        throw new ApiError(400, 'VALIDATION_ERROR', issue.message, String(issue.path[0] || ''));
      }

      const d = parsed.data;
      const catalystApp = getCatalystApp(req);
      const inserted = await insertRow(catalystApp, 'questions', {
        school_id: req.schoolId,
        teacher_id: req.auth.user_id,
        class_grade: d.class_grade,
        subject: d.subject,
        topic_taught: d.topic_taught,
        question_type: d.question_type,
        prompt: d.prompt,
        options_json: JSON.stringify(d.options),
        correct_answer: d.correct_answer,
        marks: d.marks,
      });

      res.status(201).json(mapQuestion(inserted));
    })
  );

  // DELETE /questions/:questionId
  router.delete(
    '/questions/:questionId',
    requireRole('TEACHER', 'SCHOOL_ADMIN'),
    requireSubscription(),
    asyncHandler(async (req, res) => {
      const catalystApp = getCatalystApp(req);
      const rows = await zcqlQuery(
        catalystApp,
        `SELECT ROWID FROM questions WHERE ROWID = ${Number(req.params.questionId)} AND school_id = '${escapeZcql(req.schoolId)}'`
      );
      if (rows.length === 0) throw new ApiError(404, 'NOT_FOUND', 'Question not found.');

      await deleteRow(catalystApp, 'questions', Number(req.params.questionId));
      res.json({ ok: true });
    })
  );

  // GET /contests
  router.get(
    '/contests',
    requireSubscription({ allowGraceRead: true }),
    asyncHandler(async (req, res) => {
      const catalystApp = getCatalystApp(req);
      let sql = `SELECT * FROM contests WHERE school_id = '${escapeZcql(req.schoolId)}'`;
      if (req.query.class_grade) sql += ` AND class_grade = ${Number(req.query.class_grade)}`;
      sql += ' ORDER BY CREATEDTIME DESC';

      const rows = await zcqlQuery(catalystApp, sql);
      res.json({ contests: unwrapRows(rows, 'contests').map(mapContest) });
    })
  );

  // POST /contests
  router.post(
    '/contests',
    requireRole('TEACHER', 'SCHOOL_ADMIN'),
    requireSubscription(),
    asyncHandler(async (req, res) => {
      const { title, class_grade, subject, topics, question_ids, start_time, end_time, duration_minutes, status } =
        req.body || {};
      if (!title || !class_grade || !subject || !Array.isArray(question_ids) || question_ids.length === 0) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'title, class_grade, subject, and question_ids[] are required.');
      }

      const catalystApp = getCatalystApp(req);
      const inserted = await insertRow(catalystApp, 'contests', {
        school_id: req.schoolId,
        teacher_id: req.auth.user_id,
        title,
        class_grade: Number(class_grade),
        subject,
        topics_json: JSON.stringify(topics || []),
        question_ids_json: JSON.stringify(question_ids.map(String)),
        start_time: toCatalystDatetime(start_time || new Date()),
        end_time: toCatalystDatetime(end_time || new Date(Date.now() + 86400 * 1000)),
        duration_minutes: Number(duration_minutes || 20),
        status: status || 'ACTIVE',
      });

      res.status(201).json(mapContest(inserted));
    })
  );

  // POST /contests/:contestId/submit
  router.post(
    '/contests/:contestId/submit',
    requireRole('STUDENT'),
    requireSubscription(),
    asyncHandler(async (req, res) => {
      const contestId = String(req.params.contestId);
      const answers = req.body?.answers || {};
      const catalystApp = getCatalystApp(req);

      const [cRows, sRows] = await Promise.all([
        zcqlQuery(
          catalystApp,
          `SELECT * FROM contests WHERE ROWID = ${Number(contestId)} AND school_id = '${escapeZcql(req.schoolId)}'`
        ),
        zcqlQuery(
          catalystApp,
          `SELECT * FROM students WHERE ROWID = ${Number(req.auth.user_id)} AND school_id = '${escapeZcql(req.schoolId)}'`
        ),
      ]);

      const contestRow = unwrapRows(cRows, 'contests')[0];
      const studentRow = unwrapRows(sRows, 'students')[0];
      if (!contestRow || !studentRow) {
        throw new ApiError(404, 'NOT_FOUND', 'Contest or student not found.');
      }

      const questionIds = safeJsonParse(contestRow.question_ids_json, []).map(String);
      const qRows = await zcqlQuery(
        catalystApp,
        `SELECT * FROM questions WHERE school_id = '${escapeZcql(req.schoolId)}'`
      );
      const allQs = unwrapRows(qRows, 'questions').filter((q) => questionIds.includes(String(q.ROWID)));

      let score = 0;
      let total_marks = 0;
      const topicMap = new Map();

      for (const q of allQs) {
        const marks = Number(q.marks || 1);
        total_marks += marks;
        const given = String(answers[String(q.ROWID)] ?? '').trim().toLowerCase();
        const expected = String(q.correct_answer || '').trim().toLowerCase();
        const isRight = given === expected;
        if (isRight) score += marks;

        const cur = topicMap.get(q.topic_taught) || { correct: 0, total: 0 };
        cur.total += 1;
        if (isRight) cur.correct += 1;
        topicMap.set(q.topic_taught, cur);
      }

      const topic_accuracy = Array.from(topicMap.entries()).map(([topic, val]) => ({
        topic,
        correct: val.correct,
        total: val.total,
        accuracy_pct: Math.round((val.correct / Math.max(val.total, 1)) * 100),
      }));

      // Remove previous submission if retaken
      const prevRows = await zcqlQuery(
        catalystApp,
        `SELECT ROWID FROM contest_submissions WHERE contest_id = '${escapeZcql(contestId)}' AND student_id = '${escapeZcql(String(studentRow.ROWID))}'`
      );
      for (const prev of unwrapRows(prevRows, 'contest_submissions')) {
        await deleteRow(catalystApp, 'contest_submissions', prev.ROWID);
      }

      const inserted = await insertRow(catalystApp, 'contest_submissions', {
        school_id: req.schoolId,
        contest_id: contestId,
        student_id: String(studentRow.ROWID),
        student_name: studentRow.student_name,
        roll_number: studentRow.roll_number,
        answers_json: JSON.stringify(answers),
        topic_accuracy_json: JSON.stringify(topic_accuracy),
        score,
        total_marks,
        rank: 1,
        submitted_at: toCatalystDatetime(new Date()),
      });

      // Recompute ranks across contest submissions
      const subRows = await zcqlQuery(
        catalystApp,
        `SELECT ROWID, score FROM contest_submissions WHERE contest_id = '${escapeZcql(contestId)}' ORDER BY score DESC`
      );
      const sorted = unwrapRows(subRows, 'contest_submissions');
      let finalRank = 1;
      for (let i = 0; i < sorted.length; i += 1) {
        const r = sorted[i];
        const rank = i + 1;
        if (String(r.ROWID) === String(inserted.ROWID)) finalRank = rank;
        await updateRow(catalystApp, 'contest_submissions', { ROWID: r.ROWID, rank });
      }

      // Award XP
      await updateRow(catalystApp, 'students', {
        ROWID: studentRow.ROWID,
        xp: Number(studentRow.xp || 0) + score * 10,
      });

      res.status(201).json({
        ...mapSubmission(inserted),
        rank: finalRank,
        topic_accuracy,
      });
    })
  );

  // GET /contests/:contestId/report
  router.get(
    '/contests/:contestId/report',
    requireRole('TEACHER', 'SCHOOL_ADMIN'),
    requireSubscription({ allowGraceRead: true }),
    asyncHandler(async (req, res) => {
      const contestId = String(req.params.contestId);
      const catalystApp = getCatalystApp(req);

      const [cRows, subRows] = await Promise.all([
        zcqlQuery(
          catalystApp,
          `SELECT * FROM contests WHERE ROWID = ${Number(contestId)} AND school_id = '${escapeZcql(req.schoolId)}'`
        ),
        zcqlQuery(
          catalystApp,
          `SELECT * FROM contest_submissions WHERE contest_id = '${escapeZcql(contestId)}' AND school_id = '${escapeZcql(req.schoolId)}' ORDER BY rank ASC`
        ),
      ]);

      const contestRow = unwrapRows(cRows, 'contests')[0];
      if (!contestRow) throw new ApiError(404, 'NOT_FOUND', 'Contest not found.');

      const submissions = unwrapRows(subRows, 'contest_submissions').map(mapSubmission);
      const scores = submissions.map((s) => s.score);
      const class_average = scores.length
        ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
        : 0;
      const highest_score = scores.length ? Math.max(...scores) : 0;
      const lowest_score = scores.length ? Math.min(...scores) : 0;

      const topicMap = new Map();
      for (const sub of submissions) {
        for (const ta of sub.topic_accuracy) {
          const cur = topicMap.get(ta.topic) || { correct: 0, total: 0 };
          cur.correct += ta.correct;
          cur.total += ta.total;
          topicMap.set(ta.topic, cur);
        }
      }

      const topic_breakdown = Array.from(topicMap.entries()).map(([topic, val]) => ({
        topic,
        correct: val.correct,
        total: val.total,
        accuracy_pct: Math.round((val.correct / Math.max(val.total, 1)) * 100),
      }));

      res.json({
        contest: mapContest(contestRow),
        class_average,
        highest_score,
        lowest_score,
        submissions,
        topic_breakdown,
      });
    })
  );

  // GET /contests/results?roll_number=X
  router.get(
    '/contests/results',
    requireSubscription({ allowGraceRead: true }),
    asyncHandler(async (req, res) => {
      const rollNumber = String(req.query.roll_number || req.auth.roll_number || '').trim();
      if (!rollNumber) throw new ApiError(400, 'VALIDATION_ERROR', 'roll_number is required.');

      const catalystApp = getCatalystApp(req);
      const rows = await zcqlQuery(
        catalystApp,
        `SELECT * FROM contest_submissions WHERE school_id = '${escapeZcql(req.schoolId)}' AND roll_number = '${escapeZcql(rollNumber)}' ORDER BY submitted_at DESC`
      );
      res.json({ submissions: unwrapRows(rows, 'contest_submissions').map(mapSubmission) });
    })
  );
});

module.exports = app;
