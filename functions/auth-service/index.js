const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { createExpressApp } = require('./_shared/createApp');
const { ApiError, asyncHandler } = require('./_shared/errors');
const { signSessionToken } = require('./_shared/authMiddleware');
const { PLAN_CATALOG, gradeToTier, toCatalystDatetime, safeJsonParse } = require('./_shared/constants');
const { escapeZcql, getCatalystApp, insertRow, unwrapRows, zcqlQuery } = require('./_shared/catalystAdapter');
const { getSchoolSubscription } = require('./_shared/subscriptionGuard');

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

const registerSchoolSchema = z.object({
  school_name: z.string().trim().min(3),
  official_email: z.string().trim().email(),
  phone: z.string().trim().min(8).max(20),
  address: z.string().trim().min(5),
  school_start_time: z.string().regex(timeRegex),
  school_end_time: z.string().regex(timeRegex),
  working_days: z.array(z.string()).min(1),
  require_approval: z.boolean().default(false),
  password: z.string().min(6).optional(),
});

const registerTeacherSchema = z.object({
  school_code: z.string().trim().min(4),
  teacher_name: z.string().trim().min(2),
  email: z.string().trim().email().optional(),
  address: z.string().trim().min(4),
  class_teaching: z.number().int().min(1).max(10),
  is_class_teacher: z.boolean(),
  subject_teaching: z.string().trim().min(2),
  phone_number: z.string().trim().min(8).max(20),
  teacher_start_time: z.string().regex(timeRegex),
  teacher_end_time: z.string().regex(timeRegex),
  password: z.string().min(6).optional(),
});

const registerStudentSchema = z.object({
  school_code: z.string().trim().min(4),
  student_name: z.string().trim().min(2),
  roll_number: z.string().trim().min(1).max(30),
  phone_number: z.string().trim().min(8).max(20),
  parent_email: z.string().trim().email(),
  parent_phone: z.string().trim().min(8).max(20),
  class_grade: z.number().int().min(1).max(10),
  age: z.number().int().min(5).max(18),
  password: z.string().min(6).optional(),
});

function generateSchoolCode(name) {
  const prefix = name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'SCH';
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${digits}`;
}

async function generateUniqueSchoolCode(app, schoolName) {
  for (let i = 0; i < 6; i += 1) {
    const code = generateSchoolCode(schoolName);
    const existing = await zcqlQuery(
      app,
      `SELECT ROWID FROM schools WHERE school_code = '${escapeZcql(code)}'`
    );
    if (existing.length === 0) return code;
  }
  return `SCH-${Date.now().toString().slice(-5)}`;
}

const app = createExpressApp((router) => {
  // POST /register/school
  router.post(
    '/register/school',
    asyncHandler(async (req, res) => {
      const parsed = registerSchoolSchema.safeParse(req.body);
      if (!parsed.success) {
        const issue = parsed.error.issues[0];
        throw new ApiError(400, 'VALIDATION_ERROR', issue.message, String(issue.path[0] || ''));
      }

      const data = parsed.data;
      const catalystApp = getCatalystApp(req);

      const dupEmail = await zcqlQuery(
        catalystApp,
        `SELECT ROWID FROM schools WHERE official_email = '${escapeZcql(data.official_email.toLowerCase())}'`
      );
      if (dupEmail.length > 0) {
        throw new ApiError(409, 'EMAIL_EXISTS', 'A school with this official email is already registered.', 'official_email');
      }

      const school_code = await generateUniqueSchoolCode(catalystApp, data.school_name);
      const admin_user_id = `usr_admin_${Date.now()}`;
      const password_hash = await bcrypt.hash(data.password || 'Pass@1234', 10);

      const insertedSchool = await insertRow(catalystApp, 'schools', {
        school_code,
        school_name: data.school_name,
        official_email: data.official_email.toLowerCase(),
        phone: data.phone,
        address: data.address,
        school_start_time: data.school_start_time,
        school_end_time: data.school_end_time,
        working_days_json: JSON.stringify(data.working_days),
        require_approval: Boolean(data.require_approval),
        password_hash,
        admin_user_id,
      });

      const school_id = String(insertedSchool.ROWID);
      const starter = PLAN_CATALOG.STARTER;
      const trialEnd = new Date(Date.now() + 14 * 86400 * 1000);

      const insertedSub = await insertRow(catalystApp, 'school_subscriptions', {
        school_id,
        plan_tier: 'STARTER',
        status: 'TRIAL',
        max_teachers: starter.maxTeachers,
        max_students: starter.maxStudents,
        features_json: JSON.stringify(starter.features),
        trial_ends_at: toCatalystDatetime(trialEnd),
        renews_at: toCatalystDatetime(trialEnd),
      });

      const sessionPayload = {
        role: 'SCHOOL_ADMIN',
        school_id,
        school_code,
        school_name: data.school_name,
        user_id: admin_user_id,
        display_name: `${data.school_name} Admin`,
      };
      const jwt = signSessionToken(sessionPayload);

      res.status(201).json({
        school: {
          school_id,
          school_code,
          school_name: data.school_name,
          official_email: data.official_email.toLowerCase(),
          phone: data.phone,
          address: data.address,
          school_start_time: data.school_start_time,
          school_end_time: data.school_end_time,
          working_days: data.working_days,
          require_approval: Boolean(data.require_approval),
          admin_user_id,
          created_at: insertedSchool.CREATEDTIME || new Date().toISOString(),
        },
        subscription: {
          school_id,
          plan_tier: 'STARTER',
          status: 'TRIAL',
          max_teachers: starter.maxTeachers,
          max_students: starter.maxStudents,
          active_teachers: 0,
          active_students: 0,
          trial_ends_at: trialEnd.toISOString(),
          renews_at: trialEnd.toISOString(),
          features: starter.features,
          subscription_id: String(insertedSub.ROWID),
        },
        session: { jwt, ...sessionPayload },
      });
    })
  );

  // POST /register/teacher
  router.post(
    '/register/teacher',
    asyncHandler(async (req, res) => {
      const parsed = registerTeacherSchema.safeParse(req.body);
      if (!parsed.success) {
        const issue = parsed.error.issues[0];
        throw new ApiError(400, 'VALIDATION_ERROR', issue.message, String(issue.path[0] || ''));
      }

      const data = parsed.data;
      const catalystApp = getCatalystApp(req);
      const codeUpper = data.school_code.toUpperCase();

      const schoolRows = await zcqlQuery(
        catalystApp,
        `SELECT * FROM schools WHERE school_code = '${escapeZcql(codeUpper)}'`
      );
      const school = unwrapRows(schoolRows, 'schools')[0];
      if (!school) {
        throw new ApiError(404, 'INVALID_SCHOOL_CODE', 'No registered institution matches this school code.', 'school_code');
      }

      const school_id = String(school.ROWID);
      const sub = await getSchoolSubscription(catalystApp, school_id);
      const activeTeacherRows = await zcqlQuery(
        catalystApp,
        `SELECT ROWID FROM teachers WHERE school_id = '${escapeZcql(school_id)}' AND is_active = true`
      );
      if (sub && activeTeacherRows.length >= Number(sub.max_teachers)) {
        throw new ApiError(403, 'SEAT_LIMIT_REACHED', `Teacher seat cap (${sub.max_teachers}) reached for ${school.school_name}.`);
      }

      const classStudents = await zcqlQuery(
        catalystApp,
        `SELECT ROWID FROM students WHERE school_id = '${escapeZcql(school_id)}' AND class_grade = ${Number(data.class_teaching)} AND is_active = true`
      );
      const class_strength = classStudents.length;

      const requireApproval = Boolean(school.require_approval);
      const password_hash = await bcrypt.hash(data.password || 'Pass@1234', 10);

      const inserted = await insertRow(catalystApp, 'teachers', {
        school_id,
        teacher_name: data.teacher_name,
        email: (data.email || `${data.teacher_name.toLowerCase().replace(/\s+/g, '.')}@${school.school_code.toLowerCase()}.edu`).toLowerCase(),
        password_hash,
        address: data.address,
        class_teaching: data.class_teaching,
        is_class_teacher: data.is_class_teacher,
        subject_teaching: data.subject_teaching,
        phone_number: data.phone_number,
        teacher_start_time: data.teacher_start_time,
        teacher_end_time: data.teacher_end_time,
        is_active: !requireApproval,
        approval_status: requireApproval ? 'PENDING' : 'APPROVED',
      });

      const teacher_id = String(inserted.ROWID);
      const sessionPayload = {
        role: 'TEACHER',
        school_id,
        school_code: school.school_code,
        school_name: school.school_name,
        user_id: teacher_id,
        display_name: data.teacher_name,
        class_grade: data.class_teaching,
      };
      const jwt = signSessionToken(sessionPayload);

      res.status(201).json({
        teacher: {
          teacher_id,
          school_id,
          teacher_name: data.teacher_name,
          address: data.address,
          class_teaching: data.class_teaching,
          is_class_teacher: data.is_class_teacher,
          subject_teaching: data.subject_teaching,
          class_strength,
          phone_number: data.phone_number,
          teacher_start_time: data.teacher_start_time,
          teacher_end_time: data.teacher_end_time,
          is_active: !requireApproval,
          approval_status: requireApproval ? 'PENDING' : 'APPROVED',
        },
        session: { jwt, ...sessionPayload },
      });
    })
  );

  // POST /register/student
  router.post(
    '/register/student',
    asyncHandler(async (req, res) => {
      const parsed = registerStudentSchema.safeParse(req.body);
      if (!parsed.success) {
        const issue = parsed.error.issues[0];
        throw new ApiError(400, 'VALIDATION_ERROR', issue.message, String(issue.path[0] || ''));
      }

      const data = parsed.data;
      const catalystApp = getCatalystApp(req);
      const codeUpper = data.school_code.toUpperCase();

      const schoolRows = await zcqlQuery(
        catalystApp,
        `SELECT * FROM schools WHERE school_code = '${escapeZcql(codeUpper)}'`
      );
      const school = unwrapRows(schoolRows, 'schools')[0];
      if (!school) {
        throw new ApiError(404, 'INVALID_SCHOOL_CODE', 'No registered institution matches this school code.', 'school_code');
      }

      const school_id = String(school.ROWID);
      const sub = await getSchoolSubscription(catalystApp, school_id);
      const activeStudentRows = await zcqlQuery(
        catalystApp,
        `SELECT ROWID FROM students WHERE school_id = '${escapeZcql(school_id)}' AND is_active = true`
      );
      if (sub && activeStudentRows.length >= Number(sub.max_students)) {
        throw new ApiError(403, 'SEAT_LIMIT_REACHED', `Student seat cap (${sub.max_students}) reached for ${school.school_name}.`);
      }

      const dupRoll = await zcqlQuery(
        catalystApp,
        `SELECT ROWID FROM students WHERE school_id = '${escapeZcql(school_id)}' AND class_grade = ${Number(data.class_grade)} AND roll_number = '${escapeZcql(data.roll_number)}'`
      );
      if (dupRoll.length > 0) {
        throw new ApiError(
          409,
          'DUPLICATE_ROLL_NUMBER',
          `Roll number "${data.roll_number}" is already registered in Class ${data.class_grade}.`,
          'roll_number'
        );
      }

      const requireApproval = Boolean(school.require_approval);
      const password_hash = await bcrypt.hash(data.password || 'Pass@1234', 10);

      const inserted = await insertRow(catalystApp, 'students', {
        school_id,
        student_name: data.student_name,
        roll_number: data.roll_number,
        password_hash,
        phone_number: data.phone_number,
        parent_email: data.parent_email.toLowerCase(),
        parent_phone: data.parent_phone,
        class_grade: data.class_grade,
        age: data.age,
        is_active: !requireApproval,
        approval_status: requireApproval ? 'PENDING' : 'APPROVED',
        xp: 50,
        streak_days: 1,
        badges_json: JSON.stringify(['New Explorer']),
      });

      const student_id = String(inserted.ROWID);
      const tier = gradeToTier(data.class_grade);
      const sessionPayload = {
        role: 'STUDENT',
        school_id,
        school_code: school.school_code,
        school_name: school.school_name,
        user_id: student_id,
        display_name: data.student_name,
        class_grade: data.class_grade,
        tier,
        roll_number: data.roll_number,
      };
      const jwt = signSessionToken(sessionPayload);

      res.status(201).json({
        student: {
          student_id,
          school_id,
          student_name: data.student_name,
          roll_number: data.roll_number,
          phone_number: data.phone_number,
          parent_email: data.parent_email.toLowerCase(),
          parent_phone: data.parent_phone,
          class_grade: data.class_grade,
          age: data.age,
          is_active: !requireApproval,
          approval_status: requireApproval ? 'PENDING' : 'APPROVED',
          xp: 50,
          streak_days: 1,
          badges: ['New Explorer'],
        },
        tier,
        session: { jwt, ...sessionPayload },
      });
    })
  );

  // POST /login
  router.post(
    '/login',
    asyncHandler(async (req, res) => {
      const { identifier, password, school_code } = req.body || {};
      if (!identifier || !password) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'Identifier and password are required.');
      }

      const catalystApp = getCatalystApp(req);
      const idTrim = String(identifier).trim();

      // 1. Check School Admin by official_email
      const schoolRows = await zcqlQuery(
        catalystApp,
        `SELECT * FROM schools WHERE official_email = '${escapeZcql(idTrim.toLowerCase())}'`
      );
      const adminSchool = unwrapRows(schoolRows, 'schools')[0];
      if (adminSchool && (await bcrypt.compare(password, adminSchool.password_hash))) {
        const sessionPayload = {
          role: 'SCHOOL_ADMIN',
          school_id: String(adminSchool.ROWID),
          school_code: adminSchool.school_code,
          school_name: adminSchool.school_name,
          user_id: adminSchool.admin_user_id,
          display_name: `${adminSchool.school_name} Admin`,
        };
        return res.json({ session: { jwt: signSessionToken(sessionPayload), ...sessionPayload } });
      }

      // 2. Check Teacher by email
      const teacherRows = await zcqlQuery(
        catalystApp,
        `SELECT * FROM teachers WHERE email = '${escapeZcql(idTrim.toLowerCase())}'`
      );
      const teacher = unwrapRows(teacherRows, 'teachers')[0];
      if (teacher && (await bcrypt.compare(password, teacher.password_hash))) {
        const sRows = await zcqlQuery(
          catalystApp,
          `SELECT school_code, school_name FROM schools WHERE ROWID = ${Number(teacher.school_id)}`
        );
        const sch = unwrapRows(sRows, 'schools')[0] || {};
        const sessionPayload = {
          role: 'TEACHER',
          school_id: String(teacher.school_id),
          school_code: sch.school_code || '',
          school_name: sch.school_name || '',
          user_id: String(teacher.ROWID),
          display_name: teacher.teacher_name,
          class_grade: Number(teacher.class_teaching),
        };
        return res.json({ session: { jwt: signSessionToken(sessionPayload), ...sessionPayload } });
      }

      // 3. Check Student by roll_number (+ optional school_code)
      let studentSql = `SELECT * FROM students WHERE roll_number = '${escapeZcql(idTrim)}'`;
      if (school_code) {
        const scRows = await zcqlQuery(
          catalystApp,
          `SELECT ROWID FROM schools WHERE school_code = '${escapeZcql(String(school_code).toUpperCase())}'`
        );
        const sc = unwrapRows(scRows, 'schools')[0];
        if (sc) studentSql += ` AND school_id = '${escapeZcql(String(sc.ROWID))}'`;
      }
      const studentRows = await zcqlQuery(catalystApp, studentSql);
      const student = unwrapRows(studentRows, 'students')[0];
      if (student && (await bcrypt.compare(password, student.password_hash))) {
        const sRows = await zcqlQuery(
          catalystApp,
          `SELECT school_code, school_name FROM schools WHERE ROWID = ${Number(student.school_id)}`
        );
        const sch = unwrapRows(sRows, 'schools')[0] || {};
        const grade = Number(student.class_grade);
        const sessionPayload = {
          role: 'STUDENT',
          school_id: String(student.school_id),
          school_code: sch.school_code || '',
          school_name: sch.school_name || '',
          user_id: String(student.ROWID),
          display_name: student.student_name,
          class_grade: grade,
          tier: gradeToTier(grade),
          roll_number: student.roll_number,
        };
        return res.json({ session: { jwt: signSessionToken(sessionPayload), ...sessionPayload } });
      }

      throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email/roll number or password.');
    })
  );
});

module.exports = app;
