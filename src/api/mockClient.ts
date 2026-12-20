import { catalystClient } from './catalystClient';
import { useAuthStore } from '@/store/useAuthStore';
import {
  AIDebateTurnRequest,
  AIDebateTurnResponse,
  AIScienceLabRequest,
  AIScienceLabResponse,
  ApiError,
  ApprovalStatus,
  AttendancePin,
  AttendanceRecord,
  Contest,
  ContestReportSummary,
  ContestSubmission,
  GameMove,
  GameSession,
  IEdTechApiClient,
  MarkAttendanceRequest,
  MarkAttendanceResponse,
  NotificationLog,
  PlanTier,
  Question,
  RegisterSchoolRequest,
  RegisterSchoolResponse,
  RegisterStudentRequest,
  RegisterStudentResponse,
  RegisterTeacherRequest,
  RegisterTeacherResponse,
  School,
  SchoolSubscription,
  SimulatedErrorMode,
  Student,
  StudentAttendanceReport,
  Teacher,
  Team,
  TopicAccuracy,
} from './contracts';
import {
  gradeToTier,
  INITIAL_ATTENDANCE,
  INITIAL_CONTESTS,
  INITIAL_GAME_SESSIONS,
  INITIAL_NOTIFICATION_LOGS,
  INITIAL_QUESTIONS,
  INITIAL_SCHOOL,
  INITIAL_STUDENTS,
  INITIAL_SUBMISSIONS,
  INITIAL_SUBSCRIPTION,
  INITIAL_TEACHERS,
  INITIAL_TEAMS,
  PLAN_CATALOG,
} from './fixtures';

class MockDatabase {
  schools: School[] = [INITIAL_SCHOOL];
  subscriptions: SchoolSubscription[] = [INITIAL_SUBSCRIPTION];
  teachers: Teacher[] = [...INITIAL_TEACHERS];
  students: Student[] = [...INITIAL_STUDENTS];
  attendance: AttendanceRecord[] = [...INITIAL_ATTENDANCE];
  notificationLogs: NotificationLog[] = [...INITIAL_NOTIFICATION_LOGS];
  pins: AttendancePin[] = [];
  questions: Question[] = [...INITIAL_QUESTIONS];
  contests: Contest[] = [...INITIAL_CONTESTS];
  submissions: ContestSubmission[] = [...INITIAL_SUBMISSIONS];
  teams: Team[] = [...INITIAL_TEAMS];
  gameSessions: GameSession[] = [...INITIAL_GAME_SESSIONS];
  gameMoves: GameMove[] = [];
  aiQuotaRemaining = 25;
}

const db = new MockDatabase();

export const mockConfig = {
  latencyMs: 320,
  errorMode: 'NONE' as SimulatedErrorMode,
};

function makeError(status: number, code: string, message: string, field?: string): ApiError {
  return { status, code, message, field };
}

async function waitAndCheckError(op?: 'ROLL' | 'SEAT' | 'FEATURE' | 'SCHOOL_CODE' | 'AI') {
  if (mockConfig.latencyMs > 0) {
    await new Promise((r) => setTimeout(r, mockConfig.latencyMs));
  }
  const mode = mockConfig.errorMode;
  if (mode === 'NONE') return;
  if (mode === '409_DUPLICATE_ROLL' && op === 'ROLL') {
    throw makeError(409, 'DUPLICATE_ROLL_NUMBER', '409 Conflict: Roll number already exists in this class.', 'roll_number');
  }
  if (mode === '403_SEAT_CAP' && op === 'SEAT') {
    throw makeError(403, 'SEAT_LIMIT_REACHED', '403 Forbidden: School seat cap reached. Ask your School Admin to upgrade the plan.');
  }
  if (mode === '403_FEATURE_GATED' && op === 'FEATURE') {
    throw makeError(403, 'FEATURE_GATED', '403 Forbidden: This feature requires Growth or Pro subscription.');
  }
  if (mode === '404_INVALID_SCHOOL_CODE' && op === 'SCHOOL_CODE') {
    throw makeError(404, 'INVALID_SCHOOL_CODE', '404 Not Found: No registered institution matches this school code.', 'school_code');
  }
  if (mode === '429_AI_RATE_LIMIT' && op === 'AI') {
    throw makeError(429, 'AI_RATE_LIMIT', '429 Too Many Requests: Hourly AI safety rate limit reached. Try again shortly.');
  }
}

function generateSchoolCode(name: string): string {
  const prefix =
    name
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 3)
      .toUpperCase() || 'SCH';
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${digits}`;
}

export const localMockClient: IEdTechApiClient = {
  async registerSchool(req: RegisterSchoolRequest): Promise<RegisterSchoolResponse> {
    await waitAndCheckError();
    const school_id = `sch_${Date.now()}`;
    const school_code = generateSchoolCode(req.school_name);
    const admin_user_id = `usr_admin_${Date.now()}`;
    const school: School = {
      school_id,
      school_code,
      ...req,
      admin_user_id,
      created_at: new Date().toISOString(),
    };
    const starter = PLAN_CATALOG.STARTER;
    const subscription: SchoolSubscription = {
      school_id,
      plan_tier: 'STARTER',
      status: 'TRIAL',
      max_teachers: starter.maxTeachers,
      max_students: starter.maxStudents,
      active_teachers: 0,
      active_students: 0,
      trial_ends_at: new Date(Date.now() + 14 * 86400 * 1000).toISOString(),
      renews_at: new Date(Date.now() + 14 * 86400 * 1000).toISOString(),
      features: starter.features,
    };
    db.schools.push(school);
    db.subscriptions.push(subscription);

    return {
      school,
      subscription,
      session: {
        jwt: `mock.jwt.${admin_user_id}`,
        role: 'SCHOOL_ADMIN',
        school_id,
        school_code,
        school_name: school.school_name,
        user_id: admin_user_id,
        display_name: `${school.school_name} Admin`,
      },
    };
  },

  async registerTeacher(req: RegisterTeacherRequest): Promise<RegisterTeacherResponse> {
    await waitAndCheckError('SCHOOL_CODE');
    await waitAndCheckError('SEAT');

    const school = db.schools.find((s) => s.school_code.toUpperCase() === req.school_code.trim().toUpperCase());
    if (!school) {
      throw makeError(404, 'INVALID_SCHOOL_CODE', 'School code not found. Try XYZ-4821 for demo.', 'school_code');
    }
    const sub = db.subscriptions.find((s) => s.school_id === school.school_id);
    const activeTeachers = db.teachers.filter((t) => t.school_id === school.school_id && t.is_active).length;
    if (sub && activeTeachers >= sub.max_teachers) {
      throw makeError(403, 'SEAT_LIMIT_REACHED', `Teacher seat cap (${sub.max_teachers}) reached for ${school.school_name}.`);
    }

    const classStrength = db.students.filter(
      (st) => st.school_id === school.school_id && st.class_grade === req.class_teaching && st.is_active
    ).length;

    const teacher: Teacher = {
      teacher_id: `tch_${Date.now()}`,
      school_id: school.school_id,
      teacher_name: req.teacher_name,
      address: req.address,
      class_teaching: req.class_teaching,
      is_class_teacher: req.is_class_teacher,
      subject_teaching: req.subject_teaching,
      class_strength: classStrength,
      phone_number: req.phone_number,
      teacher_start_time: req.teacher_start_time,
      teacher_end_time: req.teacher_end_time,
      is_active: !school.require_approval,
      approval_status: school.require_approval ? 'PENDING' : 'APPROVED',
    };
    db.teachers.push(teacher);
    if (sub) sub.active_teachers = db.teachers.filter((t) => t.school_id === school.school_id && t.is_active).length;

    return {
      teacher,
      session: {
        jwt: `mock.jwt.${teacher.teacher_id}`,
        role: 'TEACHER',
        school_id: school.school_id,
        school_code: school.school_code,
        school_name: school.school_name,
        user_id: teacher.teacher_id,
        display_name: teacher.teacher_name,
        class_grade: teacher.class_teaching,
      },
    };
  },

  async registerStudent(req: RegisterStudentRequest): Promise<RegisterStudentResponse> {
    await waitAndCheckError('SCHOOL_CODE');
    await waitAndCheckError('SEAT');
    await waitAndCheckError('ROLL');

    const school = db.schools.find((s) => s.school_code.toUpperCase() === req.school_code.trim().toUpperCase());
    if (!school) {
      throw makeError(404, 'INVALID_SCHOOL_CODE', 'School code not found. Try XYZ-4821 for demo.', 'school_code');
    }
    const sub = db.subscriptions.find((s) => s.school_id === school.school_id);
    const activeStudents = db.students.filter((st) => st.school_id === school.school_id && st.is_active).length;
    if (sub && activeStudents >= sub.max_students) {
      throw makeError(403, 'SEAT_LIMIT_REACHED', `Student seat cap (${sub.max_students}) reached for ${school.school_name}.`);
    }

    const dup = db.students.find(
      (st) =>
        st.school_id === school.school_id &&
        st.class_grade === req.class_grade &&
        st.roll_number.toLowerCase() === req.roll_number.trim().toLowerCase()
    );
    if (dup) {
      throw makeError(
        409,
        'DUPLICATE_ROLL_NUMBER',
        `Roll number "${req.roll_number}" is already registered in Class ${req.class_grade}.`,
        'roll_number'
      );
    }

    const student: Student = {
      student_id: `stu_${Date.now()}`,
      school_id: school.school_id,
      student_name: req.student_name,
      roll_number: req.roll_number.trim(),
      phone_number: req.phone_number,
      parent_email: req.parent_email,
      parent_phone: req.parent_phone,
      class_grade: req.class_grade,
      age: req.age,
      is_active: !school.require_approval,
      approval_status: school.require_approval ? 'PENDING' : 'APPROVED',
      xp: 50,
      streak_days: 1,
      badges: ['New Explorer'],
    };
    db.students.push(student);
    if (sub) sub.active_students = db.students.filter((st) => st.school_id === school.school_id && st.is_active).length;

    const tier = gradeToTier(student.class_grade);
    return {
      student,
      tier,
      session: {
        jwt: `mock.jwt.${student.student_id}`,
        role: 'STUDENT',
        school_id: school.school_id,
        school_code: school.school_code,
        school_name: school.school_name,
        user_id: student.student_id,
        display_name: student.student_name,
        class_grade: student.class_grade,
        tier,
        roll_number: student.roll_number,
      },
    };
  },

  async getSchoolSummary(schoolId: string) {
    await waitAndCheckError();
    const school = db.schools.find((s) => s.school_id === schoolId) ?? db.schools[0];
    const subscription = db.subscriptions.find((s) => s.school_id === school.school_id) ?? db.subscriptions[0];
    const teachers = db.teachers.filter((t) => t.school_id === school.school_id);
    const students = db.students.filter((s) => s.school_id === school.school_id);
    const notification_logs = db.notificationLogs.filter((n) => n.school_id === school.school_id);
    subscription.active_teachers = teachers.filter((t) => t.is_active).length;
    subscription.active_students = students.filter((s) => s.is_active).length;
    return { school, subscription, teachers, students, notification_logs };
  },

  async toggleMemberActive(schoolId: string, role: 'TEACHER' | 'STUDENT', memberId: string, active: boolean) {
    await waitAndCheckError();
    if (role === 'TEACHER') {
      const t = db.teachers.find((x) => x.school_id === schoolId && x.teacher_id === memberId);
      if (t) t.is_active = active;
    } else {
      const s = db.students.find((x) => x.school_id === schoolId && x.student_id === memberId);
      if (s) s.is_active = active;
    }
  },

  async approveMember(schoolId: string, role: 'TEACHER' | 'STUDENT', memberId: string, status: ApprovalStatus) {
    await waitAndCheckError();
    if (role === 'TEACHER') {
      const t = db.teachers.find((x) => x.school_id === schoolId && x.teacher_id === memberId);
      if (t) {
        t.approval_status = status;
        t.is_active = status === 'APPROVED';
      }
    } else {
      const s = db.students.find((x) => x.school_id === schoolId && x.student_id === memberId);
      if (s) {
        s.approval_status = status;
        s.is_active = status === 'APPROVED';
      }
    }
  },

  async upgradePlan(schoolId: string, plan: PlanTier): Promise<SchoolSubscription> {
    await waitAndCheckError();
    const sub = db.subscriptions.find((s) => s.school_id === schoolId) ?? db.subscriptions[0];
    const spec = PLAN_CATALOG[plan];
    sub.plan_tier = plan;
    sub.status = plan === 'STARTER' ? 'TRIAL' : 'ACTIVE';
    sub.max_teachers = spec.maxTeachers;
    sub.max_students = spec.maxStudents;
    sub.features = { ...spec.features };
    return { ...sub };
  },

  async getClassStrength(schoolId: string, classGrade: number): Promise<number> {
    await waitAndCheckError();
    return db.students.filter((s) => s.school_id === schoolId && s.class_grade === classGrade && s.is_active).length;
  },

  async getClassRoster(schoolId: string, classGrade: number): Promise<Student[]> {
    await waitAndCheckError();
    return db.students.filter((s) => s.school_id === schoolId && s.class_grade === classGrade);
  },

  async markAttendance(req: MarkAttendanceRequest): Promise<MarkAttendanceResponse> {
    await waitAndCheckError();
    const newLogs: NotificationLog[] = [];
    const sub = db.subscriptions.find((s) => s.school_id === req.school_id);

    for (const rec of req.records) {
      const stu = db.students.find((s) => s.student_id === rec.student_id);
      if (!stu) continue;
      const alertNeeded = rec.status === 'ABSENT' || rec.status === 'LATE';

      const existingIdx = db.attendance.findIndex(
        (a) => a.student_id === stu.student_id && a.attendance_date === req.attendance_date
      );
      const record: AttendanceRecord = {
        record_id: existingIdx >= 0 ? db.attendance[existingIdx].record_id : `att_${Date.now()}_${stu.roll_number}`,
        school_id: req.school_id,
        student_id: stu.student_id,
        student_name: stu.student_name,
        roll_number: stu.roll_number,
        class_grade: req.class_grade,
        attendance_date: req.attendance_date,
        status: rec.status,
        marked_by: req.marked_by,
        alert_sent: alertNeeded,
      };
      if (existingIdx >= 0) db.attendance[existingIdx] = record;
      else db.attendance.unshift(record);

      if (alertNeeded) {
        if (sub?.features.sms_enabled) {
          const smsLog: NotificationLog = {
            log_id: `nlog_sms_${Date.now()}_${stu.roll_number}`,
            school_id: req.school_id,
            student_id: stu.student_id,
            student_name: stu.student_name,
            roll_number: stu.roll_number,
            channel: 'SMS',
            recipient: stu.parent_phone,
            status: 'SENT',
            provider_ref: `DLT_TW_${Math.floor(100000 + Math.random() * 899999)}`,
            message_preview: `[Alarm] ${stu.student_name} (Roll ${stu.roll_number}, Class ${stu.class_grade}) marked ${rec.status} on ${req.attendance_date}.`,
            created_at: new Date().toISOString(),
          };
          db.notificationLogs.unshift(smsLog);
          newLogs.push(smsLog);
        }
        const emailLog: NotificationLog = {
          log_id: `nlog_em_${Date.now()}_${stu.roll_number}`,
          school_id: req.school_id,
          student_id: stu.student_id,
          student_name: stu.student_name,
          roll_number: stu.roll_number,
          channel: 'EMAIL',
          recipient: stu.parent_email,
          status: 'SENT',
          provider_ref: `ZM_${Math.floor(100000 + Math.random() * 899999)}`,
          message_preview: `Parent Alarm: ${stu.student_name} marked ${rec.status} on ${req.attendance_date}.`,
          created_at: new Date().toISOString(),
        };
        db.notificationLogs.unshift(emailLog);
        newLogs.push(emailLog);
      }
    }

    return {
      saved_count: req.records.length,
      alerts_queued: newLogs.length,
      logs: newLogs,
    };
  },

  async generateAttendancePin(schoolId: string, classGrade: number, teacherId: string): Promise<AttendancePin> {
    await waitAndCheckError();
    const pin: AttendancePin = {
      pin: String(Math.floor(1000 + Math.random() * 9000)),
      class_grade: classGrade,
      school_id: schoolId,
      expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      created_by: teacherId,
    };
    db.pins = db.pins.filter((p) => !(p.school_id === schoolId && p.class_grade === classGrade));
    db.pins.push(pin);
    return pin;
  },

  async checkInWithPin(schoolId: string, studentId: string, pinCode: string): Promise<AttendanceRecord> {
    await waitAndCheckError();
    const stu = db.students.find((s) => s.student_id === studentId && s.school_id === schoolId);
    if (!stu) throw makeError(404, 'STUDENT_NOT_FOUND', 'Student profile not found.');

    const activePin = db.pins.find(
      (p) => p.school_id === schoolId && p.class_grade === stu.class_grade && p.pin === pinCode.trim()
    );
    if (!activePin) {
      throw makeError(400, 'INVALID_PIN', 'Invalid 4-digit PIN. Ask your teacher for the active class PIN.');
    }
    if (new Date(activePin.expires_at).getTime() < Date.now()) {
      throw makeError(400, 'PIN_EXPIRED', 'This 5-minute check-in PIN has expired.');
    }

    const today = new Date().toISOString().slice(0, 10);
    const rec: AttendanceRecord = {
      record_id: `att_pin_${Date.now()}`,
      school_id: schoolId,
      student_id: stu.student_id,
      student_name: stu.student_name,
      roll_number: stu.roll_number,
      class_grade: stu.class_grade,
      attendance_date: today,
      status: 'PRESENT',
      marked_by: 'Student Self Check-In (PIN)',
      alert_sent: false,
    };
    db.attendance.unshift(rec);
    return rec;
  },

  async getAttendanceReportByRoll(schoolId: string, rollNumber: string, classGrade?: number): Promise<StudentAttendanceReport> {
    await waitAndCheckError();
    const student = db.students.find(
      (s) =>
        s.school_id === schoolId &&
        s.roll_number.toLowerCase() === rollNumber.trim().toLowerCase() &&
        (classGrade ? s.class_grade === classGrade : true)
    );
    if (!student) {
      throw makeError(404, 'ROLL_NOT_FOUND', `No student found with Roll Number "${rollNumber}".`);
    }
    const daily_logs = db.attendance.filter((a) => a.student_id === student.student_id);
    const present_days = daily_logs.filter((a) => a.status === 'PRESENT').length;
    const absent_days = daily_logs.filter((a) => a.status === 'ABSENT').length;
    const late_days = daily_logs.filter((a) => a.status === 'LATE').length;
    const total_days = Math.max(daily_logs.length, 1);
    const attendance_percentage = Math.round(((present_days + late_days * 0.5) / total_days) * 100);
    const recent_alerts = db.notificationLogs.filter((n) => n.student_id === student.student_id);

    return {
      student,
      attendance_percentage: daily_logs.length === 0 ? 100 : attendance_percentage,
      total_days: daily_logs.length,
      present_days,
      absent_days,
      late_days,
      daily_logs,
      recent_alerts,
    };
  },

  async listQuestions(schoolId: string, filters?: { class_grade?: number; subject?: string; topic_taught?: string }) {
    await waitAndCheckError();
    return db.questions.filter((q) => {
      if (q.school_id !== schoolId) return false;
      if (filters?.class_grade && q.class_grade !== filters.class_grade) return false;
      if (filters?.subject && filters.subject !== 'ALL' && q.subject !== filters.subject) return false;
      if (filters?.topic_taught && filters.topic_taught !== 'ALL' && q.topic_taught !== filters.topic_taught) return false;
      return true;
    });
  },

  async createQuestion(q: Omit<Question, 'question_id'>): Promise<Question> {
    await waitAndCheckError();
    const created: Question = { ...q, question_id: `q_${Date.now()}` };
    db.questions.unshift(created);
    return created;
  },

  async deleteQuestion(schoolId: string, questionId: string): Promise<void> {
    await waitAndCheckError();
    db.questions = db.questions.filter((q) => !(q.school_id === schoolId && q.question_id === questionId));
  },

  async listContests(schoolId: string, classGrade?: number): Promise<Contest[]> {
    await waitAndCheckError();
    return db.contests.filter((c) => c.school_id === schoolId && (classGrade ? c.class_grade === classGrade : true));
  },

  async createContest(c: Omit<Contest, 'contest_id'>): Promise<Contest> {
    await waitAndCheckError();
    const created: Contest = { ...c, contest_id: `con_${Date.now()}` };
    db.contests.unshift(created);
    return created;
  },

  async submitContest(contestId: string, studentId: string, answers: Record<string, string>): Promise<ContestSubmission> {
    await waitAndCheckError();
    const contest = db.contests.find((c) => c.contest_id === contestId);
    const student = db.students.find((s) => s.student_id === studentId);
    if (!contest || !student) throw makeError(404, 'NOT_FOUND', 'Contest or student not found.');

    const qs = db.questions.filter((q) => contest.question_ids.includes(q.question_id));
    let score = 0;
    let total_marks = 0;
    const topicMap = new Map<string, { correct: number; total: number }>();

    for (const q of qs) {
      total_marks += q.marks;
      const given = (answers[q.question_id] ?? '').trim().toLowerCase();
      const expected = q.correct_answer.trim().toLowerCase();
      const isRight = given === expected;
      if (isRight) score += q.marks;
      const entry = topicMap.get(q.topic_taught) ?? { correct: 0, total: 0 };
      entry.total += 1;
      if (isRight) entry.correct += 1;
      topicMap.set(q.topic_taught, entry);
    }

    const topic_accuracy: TopicAccuracy[] = Array.from(topicMap.entries()).map(([topic, val]) => ({
      topic,
      correct: val.correct,
      total: val.total,
      accuracy_pct: Math.round((val.correct / Math.max(val.total, 1)) * 100),
    }));

    const submission: ContestSubmission = {
      submission_id: `sub_${Date.now()}`,
      school_id: contest.school_id,
      contest_id: contest.contest_id,
      student_id: student.student_id,
      student_name: student.student_name,
      roll_number: student.roll_number,
      answers,
      score,
      total_marks,
      rank: 1,
      topic_accuracy,
      submitted_at: new Date().toISOString(),
    };

    db.submissions = db.submissions.filter(
      (s) => !(s.contest_id === contestId && s.student_id === studentId)
    );
    db.submissions.push(submission);

    // Recompute ranks for this contest
    const contestSubs = db.submissions
      .filter((s) => s.contest_id === contestId)
      .sort((a, b) => b.score - a.score);
    contestSubs.forEach((s, idx) => {
      s.rank = idx + 1;
    });

    student.xp += score * 10;
    return submission;
  },

  async getContestReport(schoolId: string, contestId: string): Promise<ContestReportSummary> {
    await waitAndCheckError();
    const contest = db.contests.find((c) => c.school_id === schoolId && c.contest_id === contestId);
    if (!contest) throw makeError(404, 'NOT_FOUND', 'Contest not found.');
    const submissions = db.submissions
      .filter((s) => s.contest_id === contestId)
      .sort((a, b) => a.rank - b.rank);
    const scores = submissions.map((s) => s.score);
    const class_average = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : 0;
    const highest_score = scores.length ? Math.max(...scores) : 0;
    const lowest_score = scores.length ? Math.min(...scores) : 0;

    const topicMap = new Map<string, { correct: number; total: number }>();
    for (const sub of submissions) {
      for (const ta of sub.topic_accuracy) {
        const cur = topicMap.get(ta.topic) ?? { correct: 0, total: 0 };
        cur.correct += ta.correct;
        cur.total += ta.total;
        topicMap.set(ta.topic, cur);
      }
    }
    const topic_breakdown: TopicAccuracy[] = Array.from(topicMap.entries()).map(([topic, val]) => ({
      topic,
      correct: val.correct,
      total: val.total,
      accuracy_pct: Math.round((val.correct / Math.max(val.total, 1)) * 100),
    }));

    return { contest, class_average, highest_score, lowest_score, submissions, topic_breakdown };
  },

  async getStudentContestResults(schoolId: string, rollNumber: string): Promise<ContestSubmission[]> {
    await waitAndCheckError();
    return db.submissions.filter(
      (s) => s.school_id === schoolId && s.roll_number.toLowerCase() === rollNumber.trim().toLowerCase()
    );
  },

  async listTeams(schoolId: string, classGrade?: number): Promise<Team[]> {
    await waitAndCheckError();
    return db.teams.filter((t) => t.school_id === schoolId && (classGrade ? t.class_grade === classGrade : true));
  },

  async createTeam(t: Omit<Team, 'team_id' | 'wins' | 'losses'>): Promise<Team> {
    await waitAndCheckError();
    const created: Team = { ...t, team_id: `team_${Date.now()}`, wins: 0, losses: 0 };
    db.teams.unshift(created);
    return created;
  },

  async listGameSessions(schoolId: string, classGrade?: number): Promise<GameSession[]> {
    await waitAndCheckError();
    return db.gameSessions.filter((g) => g.school_id === schoolId && (classGrade ? g.class_grade === classGrade : true));
  },

  async scheduleGame(
    g: Omit<GameSession, 'game_session_id' | 'score_a' | 'score_b' | 'current_turn' | 'status'>
  ): Promise<GameSession> {
    if (g.sync_mode === 'LIVE') {
      await waitAndCheckError('FEATURE');
      const sub = db.subscriptions.find((s) => s.school_id === g.school_id);
      if (sub && !sub.features.live_games_enabled) {
        throw makeError(403, 'FEATURE_GATED', 'Live Multiplayer (AppSail WebSockets) requires Growth or Pro plan.');
      }
    } else {
      await waitAndCheckError();
    }
    const created: GameSession = {
      ...g,
      game_session_id: `gm_${Date.now()}`,
      score_a: 0,
      score_b: 0,
      current_turn: 'A',
      status: 'LIVE',
    };
    db.gameSessions.unshift(created);
    return created;
  },

  async submitGameMove(
    sessionId: string,
    actorId: string,
    actorName: string,
    side: 'A' | 'B',
    summary: string,
    isCorrect: boolean,
    pointsDelta: number
  ) {
    await waitAndCheckError();
    const session = db.gameSessions.find((g) => g.game_session_id === sessionId);
    if (!session) throw makeError(404, 'NOT_FOUND', 'Game session not found.');
    if (side === 'A') session.score_a += pointsDelta;
    else session.score_b += pointsDelta;
    session.current_turn = side === 'A' ? 'B' : 'A';
    const move: GameMove = {
      move_id: `mv_${Date.now()}`,
      school_id: session.school_id,
      game_session_id: sessionId,
      actor_id: actorId,
      actor_name: actorName,
      summary,
      is_correct: isCorrect,
      points_delta: pointsDelta,
      created_at: new Date().toISOString(),
    };
    db.gameMoves.unshift(move);
    return { session: { ...session }, move };
  },

  async runAIDebateTurn(req: AIDebateTurnRequest): Promise<AIDebateTurnResponse> {
    await waitAndCheckError('FEATURE');
    await waitAndCheckError('AI');

    const sub = db.subscriptions.find((s) => s.school_id === req.school_id);
    if (sub && !sub.features.ai_enabled) {
      throw makeError(403, 'FEATURE_GATED', 'AI Debate requires the Pro Institution plan.');
    }

    const lower = req.student_input.toLowerCase();
    const blockedWords = ['hate', 'stupid', 'idiot', 'kill', 'violent'];
    const flagged = blockedWords.some((w) => lower.includes(w));
    db.aiQuotaRemaining = Math.max(0, db.aiQuotaRemaining - 1);

    if (flagged) {
      return {
        ai_response:
          'Let us keep our classroom debate respectful and focused on evidence! Try rephrasing your point with a kind example.',
        feedback: 'Safety Guardrail triggered: Please use respectful academic language.',
        score_delta: 0,
        safety_flagged: true,
        safety_reason: 'Child-safe moderation filter flagged unkind phrasing.',
        remaining_quota: db.aiQuotaRemaining,
      };
    }

    const toneByTier: Record<1 | 2 | 3, string> = {
      1: `Great idea! I hear you say "${req.student_input.slice(0, 60)}". What if we also think about how it helps our friends and nature?`,
      2: `Solid argument for Turn ${req.turn_number}! While your point on "${req.topic}" is compelling, consider the trade-off in daily school life. How would you respond to that?`,
      3: `Well-reasoned premise. However, from an analytical standpoint on "${req.topic}", empirical evidence suggests we must weigh scalability and equity. How do you address that counterpoint?`,
    };

    return {
      ai_response: toneByTier[req.tier],
      feedback: req.student_input.length > 25 ? '+15 pts: Clear reasoning & evidence!' : '+8 pts: Try adding a concrete example next turn.',
      score_delta: req.student_input.length > 25 ? 15 : 8,
      safety_flagged: false,
      remaining_quota: db.aiQuotaRemaining,
    };
  },

  async runAIScienceLab(req: AIScienceLabRequest): Promise<AIScienceLabResponse> {
    await waitAndCheckError('FEATURE');
    await waitAndCheckError('AI');

    const sub = db.subscriptions.find((s) => s.school_id === req.school_id);
    if (sub && !sub.features.ai_enabled) {
      throw makeError(403, 'FEATURE_GATED', 'AI Science Lab (8th–10th) requires the Pro Institution plan.');
    }

    db.aiQuotaRemaining = Math.max(0, db.aiQuotaRemaining - 1);
    const paramSummary = Object.entries(req.parameters)
      .map(([k, v]) => `${k}=${v}`)
      .join(', ');

    return {
      ai_response: `Lab Assistant Analysis (${paramSummary}): Based on your hypothesis "${req.student_question}", adjusting these parameters directly shifts the reaction rate and equilibrium. Record your trial observation and test one control variable at a time.`,
      observation_summary: `Simulated telemetry logged for ${req.experiment_id} with ${paramSummary}.`,
      safety_note: 'Virtual Lab Guardrail Active: High-energy parameters are safely simulated.',
      remaining_quota: db.aiQuotaRemaining,
    };
  },
};

function shouldUseMock(methodName: string, args: unknown[]): boolean {
  if (mockConfig.errorMode !== 'NONE') return true;
  if (methodName === 'getClassStrength' && args[0] === 'sch_xyz_001') return true;
  if (methodName.startsWith('register')) return false;
  const jwt = useAuthStore.getState().session?.jwt;
  if (!jwt || jwt.startsWith('demo.jwt.') || jwt.startsWith('mock.jwt.')) return true;
  return false;
}

export const mockClient: IEdTechApiClient = new Proxy(localMockClient, {
  get(target, prop: keyof IEdTechApiClient) {
    return (...args: unknown[]) => {
      const impl = shouldUseMock(String(prop), args) ? target : catalystClient;
      return (impl[prop] as (...a: unknown[]) => unknown)(...args);
    };
  },
});
