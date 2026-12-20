const { createExpressApp } = require('./_shared/createApp');
const { ApiError, asyncHandler } = require('./_shared/errors');
const { authMiddleware, requireRole } = require('./_shared/authMiddleware');
const { tenantGuard } = require('./_shared/tenantGuard');
const { getSchoolSubscription } = require('./_shared/subscriptionGuard');
const { safeJsonParse } = require('./_shared/constants');
const { escapeZcql, getCatalystApp, unwrapRows, updateRow, zcqlQuery } = require('./_shared/catalystAdapter');

function mapTeacher(row, strengthMap) {
  return {
    teacher_id: String(row.ROWID),
    school_id: String(row.school_id),
    teacher_name: row.teacher_name,
    address: row.address,
    class_teaching: Number(row.class_teaching),
    is_class_teacher: Boolean(row.is_class_teacher),
    subject_teaching: row.subject_teaching,
    class_strength: strengthMap.get(Number(row.class_teaching)) || 0,
    phone_number: row.phone_number,
    teacher_start_time: row.teacher_start_time,
    teacher_end_time: row.teacher_end_time,
    is_active: Boolean(row.is_active),
    approval_status: row.approval_status || 'APPROVED',
  };
}

function mapStudent(row) {
  return {
    student_id: String(row.ROWID),
    school_id: String(row.school_id),
    student_name: row.student_name,
    roll_number: row.roll_number,
    phone_number: row.phone_number,
    parent_email: row.parent_email,
    parent_phone: row.parent_phone,
    class_grade: Number(row.class_grade),
    age: Number(row.age),
    is_active: Boolean(row.is_active),
    approval_status: row.approval_status || 'APPROVED',
    xp: Number(row.xp || 0),
    streak_days: Number(row.streak_days || 0),
    badges: safeJsonParse(row.badges_json, []),
  };
}

const app = createExpressApp((router) => {
  // Public pre-signup or authenticated class strength lookup
  router.get(
    '/teacher/class-strength',
    asyncHandler(async (req, res) => {
      const catalystApp = getCatalystApp(req);
      const classGrade = Number(req.query.class_grade);
      if (!classGrade || classGrade < 1 || classGrade > 10) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'class_grade (1-10) is required.');
      }

      let schoolId = req.query.school_id ? String(req.query.school_id) : null;
      if (!schoolId && req.query.school_code) {
        const sRows = await zcqlQuery(
          catalystApp,
          `SELECT ROWID FROM schools WHERE school_code = '${escapeZcql(String(req.query.school_code).toUpperCase())}'`
        );
        const s = unwrapRows(sRows, 'schools')[0];
        if (!s) throw new ApiError(404, 'INVALID_SCHOOL_CODE', 'School code not found.');
        schoolId = String(s.ROWID);
      }
      if (!schoolId) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'school_id or school_code is required.');
      }

      const rows = await zcqlQuery(
        catalystApp,
        `SELECT ROWID FROM students WHERE school_id = '${escapeZcql(schoolId)}' AND class_grade = ${classGrade} AND is_active = true`
      );
      res.json({ class_grade: classGrade, class_strength: rows.length });
    })
  );

  // Authenticated routes below
  router.use(authMiddleware, tenantGuard);

  // GET /school/summary
  router.get(
    '/school/summary',
    requireRole('SCHOOL_ADMIN'),
    asyncHandler(async (req, res) => {
      const catalystApp = getCatalystApp(req);
      const schoolId = req.schoolId;

      const [schoolRows, sub, teacherRows, studentRows, logRows] = await Promise.all([
        zcqlQuery(catalystApp, `SELECT * FROM schools WHERE ROWID = ${Number(schoolId)}`),
        getSchoolSubscription(catalystApp, schoolId),
        zcqlQuery(catalystApp, `SELECT * FROM teachers WHERE school_id = '${escapeZcql(schoolId)}'`),
        zcqlQuery(catalystApp, `SELECT * FROM students WHERE school_id = '${escapeZcql(schoolId)}'`),
        zcqlQuery(
          catalystApp,
          `SELECT * FROM notification_logs WHERE school_id = '${escapeZcql(schoolId)}' ORDER BY CREATEDTIME DESC LIMIT 100`
        ),
      ]);

      const schoolRow = unwrapRows(schoolRows, 'schools')[0];
      if (!schoolRow) throw new ApiError(404, 'NOT_FOUND', 'School not found.');

      const students = unwrapRows(studentRows, 'students').map(mapStudent);
      const strengthMap = new Map();
      for (const st of students) {
        if (st.is_active) {
          strengthMap.set(st.class_grade, (strengthMap.get(st.class_grade) || 0) + 1);
        }
      }

      const teachers = unwrapRows(teacherRows, 'teachers').map((t) => mapTeacher(t, strengthMap));
      const notification_logs = unwrapRows(logRows, 'notification_logs').map((l) => ({
        log_id: String(l.ROWID),
        school_id: String(l.school_id),
        student_id: String(l.student_id),
        student_name: l.student_name,
        roll_number: l.roll_number,
        channel: l.channel,
        recipient: l.recipient,
        status: l.status,
        provider_ref: l.provider_ref || '',
        message_preview: l.message_preview || '',
        created_at: l.CREATEDTIME || new Date().toISOString(),
      }));

      const activeTeachers = teachers.filter((t) => t.is_active).length;
      const activeStudents = students.filter((s) => s.is_active).length;

      res.json({
        school: {
          school_id: String(schoolRow.ROWID),
          school_code: schoolRow.school_code,
          school_name: schoolRow.school_name,
          official_email: schoolRow.official_email,
          phone: schoolRow.phone,
          address: schoolRow.address,
          school_start_time: schoolRow.school_start_time,
          school_end_time: schoolRow.school_end_time,
          working_days: safeJsonParse(schoolRow.working_days_json, []),
          require_approval: Boolean(schoolRow.require_approval),
          admin_user_id: schoolRow.admin_user_id,
          created_at: schoolRow.CREATEDTIME || new Date().toISOString(),
        },
        subscription: sub
          ? {
              school_id: String(sub.school_id),
              plan_tier: sub.plan_tier,
              status: sub.status,
              max_teachers: Number(sub.max_teachers),
              max_students: Number(sub.max_students),
              active_teachers: activeTeachers,
              active_students: activeStudents,
              trial_ends_at: sub.trial_ends_at,
              renews_at: sub.renews_at,
              features: sub.features,
            }
          : null,
        teachers,
        students,
        notification_logs,
      });
    })
  );

  // PATCH /school/members/toggle
  router.patch(
    '/school/members/toggle',
    requireRole('SCHOOL_ADMIN'),
    asyncHandler(async (req, res) => {
      const { role, member_id, active } = req.body || {};
      if (!['TEACHER', 'STUDENT'].includes(role) || !member_id || typeof active !== 'boolean') {
        throw new ApiError(400, 'VALIDATION_ERROR', 'role (TEACHER|STUDENT), member_id, and active (boolean) are required.');
      }

      const catalystApp = getCatalystApp(req);
      const table = role === 'TEACHER' ? 'teachers' : 'students';
      const rows = await zcqlQuery(
        catalystApp,
        `SELECT ROWID FROM ${table} WHERE ROWID = ${Number(member_id)} AND school_id = '${escapeZcql(req.schoolId)}'`
      );
      if (rows.length === 0) throw new ApiError(404, 'NOT_FOUND', 'Member not found in your school.');

      await updateRow(catalystApp, table, { ROWID: Number(member_id), is_active: active });
      res.json({ ok: true });
    })
  );

  // PATCH /school/members/approve
  router.patch(
    '/school/members/approve',
    requireRole('SCHOOL_ADMIN'),
    asyncHandler(async (req, res) => {
      const { role, member_id, status } = req.body || {};
      if (!['TEACHER', 'STUDENT'].includes(role) || !member_id || !['APPROVED', 'PENDING', 'REJECTED'].includes(status)) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'role, member_id, and valid status are required.');
      }

      const catalystApp = getCatalystApp(req);
      const table = role === 'TEACHER' ? 'teachers' : 'students';
      const rows = await zcqlQuery(
        catalystApp,
        `SELECT ROWID FROM ${table} WHERE ROWID = ${Number(member_id)} AND school_id = '${escapeZcql(req.schoolId)}'`
      );
      if (rows.length === 0) throw new ApiError(404, 'NOT_FOUND', 'Member not found in your school.');

      await updateRow(catalystApp, table, {
        ROWID: Number(member_id),
        approval_status: status,
        is_active: status === 'APPROVED',
      });
      res.json({ ok: true });
    })
  );

  // GET /teacher/roster
  router.get(
    '/teacher/roster',
    requireRole('TEACHER', 'SCHOOL_ADMIN'),
    asyncHandler(async (req, res) => {
      const classGrade = Number(req.query.class_grade || req.auth.class_grade);
      if (!classGrade) throw new ApiError(400, 'VALIDATION_ERROR', 'class_grade is required.');

      const catalystApp = getCatalystApp(req);
      const rows = await zcqlQuery(
        catalystApp,
        `SELECT * FROM students WHERE school_id = '${escapeZcql(req.schoolId)}' AND class_grade = ${classGrade} ORDER BY roll_number ASC`
      );
      res.json({ students: unwrapRows(rows, 'students').map(mapStudent) });
    })
  );
});

module.exports = app;
