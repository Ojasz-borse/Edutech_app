/**
 * Local end-to-end verification harness for all Zoho Catalyst services + AppSail Socket.io.
 * Stubs Catalyst Data Store (ZCQL + CRUD) and Cache in memory so every route, guard,
 * and payload contract can be verified locally before `catalyst deploy`.
 */
const http = require('http');
const assert = require('assert');
const express = require('../functions/auth-service/node_modules/express');

// --- Minimal In-Memory Catalyst SDK Stub ---
function createInMemoryCatalyst() {
  const tables = {
    schools: [],
    school_subscriptions: [],
    teachers: [],
    students: [],
    attendance_records: [],
    notification_logs: [],
    questions: [],
    contests: [],
    contest_submissions: [],
    teams: [],
    game_sessions: [],
    game_moves: [],
  };
  const cacheStore = new Map();
  let nextId = 1000;

  function matchWhere(row, whereClause) {
    if (!whereClause) return true;
    const parts = whereClause.split(/\s+AND\s+/i);
    return parts.every((cond) => {
      const mIn = cond.match(/^(\w+)\s+IN\s*\(([^)]+)\)$/i);
      if (mIn) {
        const col = mIn[1];
        const vals = mIn[2].split(',').map((v) => v.trim().replace(/^'|'$/g, ''));
        return vals.includes(String(row[col]));
      }
      const mEq = cond.match(/^(\w+)\s*=\s*(.+)$/);
      if (mEq) {
        const col = mEq[1];
        let val = mEq[2].trim();
        if (val === 'true') return Boolean(row[col]) === true;
        if (val === 'false') return Boolean(row[col]) === false;
        val = val.replace(/^'|'$/g, '');
        return String(row[col]) === val;
      }
      return true;
    });
  }

  return {
    zcql() {
      return {
        async executeZCQLQuery(sql) {
          const m = sql.match(/SELECT\s+.+?\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER BY\s+(.+?))?(?:\s+LIMIT\s+(\d+))?$/i);
          if (!m) return [];
          const [, tableName, whereClause, orderBy, limitStr] = m;
          let rows = (tables[tableName] || []).filter((r) => matchWhere(r, whereClause));
          if (orderBy) {
            const [col, dir] = orderBy.trim().split(/\s+/);
            rows = [...rows].sort((a, b) => {
              const av = a[col] ?? 0;
              const bv = b[col] ?? 0;
              return dir?.toUpperCase() === 'DESC' ? (bv > av ? 1 : -1) : av > bv ? 1 : -1;
            });
          }
          if (limitStr) rows = rows.slice(0, Number(limitStr));
          return rows.map((r) => ({ [tableName]: { ...r } }));
        },
      };
    },
    datastore() {
      return {
        table(tableName) {
          return {
            async insertRow(data) {
              const row = {
                ...data,
                ROWID: String(++nextId),
                CREATEDTIME: new Date().toISOString(),
              };
              tables[tableName].push(row);
              return { ...row };
            },
            async updateRow(data) {
              const idx = tables[tableName].findIndex((r) => String(r.ROWID) === String(data.ROWID));
              if (idx >= 0) {
                tables[tableName][idx] = { ...tables[tableName][idx], ...data };
                return { ...tables[tableName][idx] };
              }
              return null;
            },
            async deleteRow(rowId) {
              tables[tableName] = tables[tableName].filter((r) => String(r.ROWID) !== String(rowId));
              return true;
            },
          };
        },
      };
    },
    cache() {
      return {
        segment(name = 'default') {
          return {
            async put(key, value) {
              cacheStore.set(`${name}:${key}`, String(value));
              return true;
            },
            async getValue(key) {
              return cacheStore.get(`${name}:${key}`) ?? null;
            },
          };
        },
      };
    },
  };
}

async function main() {
  const stubApp = createInMemoryCatalyst();
  const root = express();
  root.use((req, _res, next) => {
    req._catalystApp = stubApp;
    next();
  });

  // Mount all 7 Catalyst services
  root.use(require('../functions/auth-service/index.js'));
  root.use(require('../functions/school-teacher-service/index.js'));
  root.use(require('../functions/attendance-service/index.js'));
  root.use(require('../functions/billing-service/index.js'));
  root.use(require('../functions/contest-service/index.js'));
  root.use(require('../functions/game-service/index.js'));
  root.use(require('../functions/ai-service/index.js'));

  const server = http.createServer(root);
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  async function api(path, { method = 'GET', token, body } = {}) {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await res.json();
    return { status: res.status, json };
  }

  try {
    console.log('1. Testing School Registration...');
    const schRes = await api('/register/school', {
      method: 'POST',
      body: {
        school_name: 'Sunrise Academy',
        official_email: 'admin@sunrise.edu.in',
        phone: '+91 9876543210',
        address: '42 Knowledge Park, Bengaluru',
        school_start_time: '08:30',
        school_end_time: '15:00',
        working_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        require_approval: false,
      },
    });
    assert.strictEqual(schRes.status, 201);
    const schoolCode = schRes.json.school.school_code;
    const adminJwt = schRes.json.session.jwt;
    assert.ok(schoolCode && adminJwt);

    console.log('2. Testing Teacher & Student Registration + Duplicate Roll 409...');
    const tchRes = await api('/register/teacher', {
      method: 'POST',
      body: {
        school_code: schoolCode,
        teacher_name: 'Priya Nair',
        email: 'priya@sunrise.edu.in',
        address: 'Indiranagar',
        class_teaching: 6,
        is_class_teacher: true,
        subject_teaching: 'Mathematics',
        phone_number: '+91 9820011223',
        teacher_start_time: '08:15',
        teacher_end_time: '15:15',
      },
    });
    assert.strictEqual(tchRes.status, 201);
    const teacherJwt = tchRes.json.session.jwt;

    const stuRes = await api('/register/student', {
      method: 'POST',
      body: {
        school_code: schoolCode,
        student_name: 'Ananya Rao',
        roll_number: '601',
        phone_number: '+91 9900112233',
        parent_email: 'parent@example.com',
        parent_phone: '+91 9900112234',
        class_grade: 6,
        age: 11,
      },
    });
    assert.strictEqual(stuRes.status, 201);
    assert.strictEqual(stuRes.json.tier, 2);
    const studentId = stuRes.json.student.student_id;
    const studentJwt = stuRes.json.session.jwt;

    const dupRoll = await api('/register/student', {
      method: 'POST',
      body: {
        school_code: schoolCode,
        student_name: 'Dup Student',
        roll_number: '601',
        phone_number: '+91 9900112233',
        parent_email: 'p2@example.com',
        parent_phone: '+91 9900112235',
        class_grade: 6,
        age: 11,
      },
    });
    assert.strictEqual(dupRoll.status, 409);

    console.log('3. Testing Login & School Summary...');
    const loginRes = await api('/login', {
      method: 'POST',
      body: { identifier: 'admin@sunrise.edu.in', password: 'Pass@1234' },
    });
    assert.strictEqual(loginRes.status, 200);
    assert.strictEqual(loginRes.json.session.role, 'SCHOOL_ADMIN');

    const summaryRes = await api('/school/summary', { token: adminJwt });
    assert.strictEqual(summaryRes.status, 200);
    assert.strictEqual(summaryRes.json.teachers.length, 1);
    assert.strictEqual(summaryRes.json.students.length, 1);

    console.log('4. Testing Attendance Mark, PIN, Check-In & Report...');
    const attRes = await api('/attendance/mark', {
      method: 'POST',
      token: teacherJwt,
      body: {
        class_grade: 6,
        attendance_date: '2026-12-20',
        marked_by: 'Priya Nair',
        records: [{ student_id: studentId, status: 'ABSENT' }],
      },
    });
    assert.strictEqual(attRes.status, 200);
    assert.strictEqual(attRes.json.saved_count, 1);

    const pinRes = await api('/attendance/pin', {
      method: 'POST',
      token: teacherJwt,
      body: { class_grade: 6 },
    });
    assert.strictEqual(pinRes.status, 200);
    const checkinRes = await api('/attendance/checkin', {
      method: 'POST',
      token: studentJwt,
      body: { pin: pinRes.json.pin },
    });
    assert.strictEqual(checkinRes.status, 200);
    assert.strictEqual(checkinRes.json.status, 'PRESENT');

    const reportRes = await api('/attendance/report?roll_number=601', { token: studentJwt });
    assert.strictEqual(reportRes.status, 200);
    assert.strictEqual(reportRes.json.total_days, 2);

    console.log('5. Testing Question Bank, Contest & Auto-Grading...');
    const qRes = await api('/questions', {
      method: 'POST',
      token: teacherJwt,
      body: {
        class_grade: 6,
        subject: 'Mathematics',
        topic_taught: 'Fractions',
        question_type: 'MCQ',
        prompt: 'What is 1/2 + 1/4?',
        options: ['3/4', '2/6', '1/3', '1'],
        correct_answer: '3/4',
        marks: 5,
      },
    });
    assert.strictEqual(qRes.status, 201);
    const qId = qRes.json.question_id;

    const conRes = await api('/contests', {
      method: 'POST',
      token: teacherJwt,
      body: {
        title: 'Fractions Sprint',
        class_grade: 6,
        subject: 'Mathematics',
        topics: ['Fractions'],
        question_ids: [qId],
        duration_minutes: 15,
      },
    });
    assert.strictEqual(conRes.status, 201);
    const contestId = conRes.json.contest_id;

    const subRes = await api(`/contests/${contestId}/submit`, {
      method: 'POST',
      token: studentJwt,
      body: { answers: { [qId]: '3/4' } },
    });
    assert.strictEqual(subRes.status, 201);
    assert.strictEqual(subRes.json.score, 5);
    assert.strictEqual(subRes.json.rank, 1);

    const conReport = await api(`/contests/${contestId}/report`, { token: teacherJwt });
    assert.strictEqual(conReport.status, 200);
    assert.strictEqual(conReport.json.class_average, 5);

    console.log('6. Testing Plan Upgrade (PRO), Teams, Games & AI...');
    const gatedGame = await api('/games/schedule', {
      method: 'POST',
      token: teacherJwt,
      body: {
        class_grade: 6,
        game_type: 'TUG_OF_WAR',
        match_format: '1V1',
        sync_mode: 'LIVE',
        participant_a_id: studentId,
        participant_b_id: 'bot_1',
      },
    });
    assert.strictEqual(gatedGame.status, 403);

    const upgRes = await api('/billing/upgrade', {
      method: 'POST',
      token: adminJwt,
      body: { plan_tier: 'PRO' },
    });
    assert.strictEqual(upgRes.status, 200);
    assert.strictEqual(upgRes.json.features.ai_enabled, true);

    const gameRes = await api('/games/schedule', {
      method: 'POST',
      token: teacherJwt,
      body: {
        class_grade: 6,
        game_type: 'TUG_OF_WAR',
        match_format: '1V1',
        sync_mode: 'LIVE',
        participant_a_id: studentId,
        participant_a_name: 'Ananya Rao',
        participant_b_id: 'bot_1',
        participant_b_name: 'QuizBot',
      },
    });
    assert.strictEqual(gameRes.status, 201);
    const sessionId = gameRes.json.game_session_id;

    const moveRes = await api(`/games/${sessionId}/move`, {
      method: 'POST',
      token: studentJwt,
      body: { side: 'A', summary: 'Answered 3/4', is_correct: true, points_delta: 10 },
    });
    assert.strictEqual(moveRes.status, 200);
    assert.strictEqual(moveRes.json.session.score_a, 10);

    const aiDebate = await api('/ai/debate-turn', {
      method: 'POST',
      token: studentJwt,
      body: { tier: 2, topic: 'Renewable Energy', stance: 'FOR', student_input: 'Solar power reduces carbon emissions in schools.', turn_number: 1 },
    });
    assert.strictEqual(aiDebate.status, 200);
    assert.strictEqual(aiDebate.json.safety_flagged, false);

    console.log('7. Testing AppSail Socket.io Server...');
    process.env.APPSAIL_PORT = '9123';
    require('../appsail-games/index.js');
    await new Promise((r) => setTimeout(r, 200));
    const healthRes = await fetch('http://127.0.0.1:9123/health');
    const healthJson = await healthRes.json();
    assert.strictEqual(healthRes.status, 200);
    assert.strictEqual(healthJson.ok, true);
    const eioRes = await fetch('http://127.0.0.1:9123/socket.io/?EIO=4&transport=polling');
    const eioText = await eioRes.text();
    assert.strictEqual(eioRes.status, 200);
    assert.ok(eioText.includes('"sid"'));

    console.log('\nALL BACKEND & SOCKET.IO CHECKS PASSED!');
  } finally {
    server.close();
    process.exit(0);
  }
}

main().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
