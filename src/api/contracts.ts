// Frozen API Contracts — Swappable between Local Mock Layer and Zoho Catalyst Serverless + AppSail

export type UserRole = 'SCHOOL_ADMIN' | 'TEACHER' | 'STUDENT';
export type GradeTier = 1 | 2 | 3;

export type PlanTier = 'STARTER' | 'GROWTH' | 'PRO';
export type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'GRACE_PERIOD' | 'SUSPENDED';

export type ApprovalStatus = 'APPROVED' | 'PENDING' | 'REJECTED';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE';
export type NotificationChannel = 'SMS' | 'EMAIL';
export type NotificationStatus = 'SENT' | 'FAILED';

export type QuestionType = 'MCQ' | 'TRUE_FALSE' | 'SHORT_ANSWER';
export type ContestStatus = 'SCHEDULED' | 'ACTIVE' | 'COMPLETED';

export type GameType =
  | 'FRACTION_PIZZA'
  | 'TUG_OF_WAR'
  | 'CASTLE_CONQUEROR'
  | 'AI_DEBATE'
  | 'AI_SCIENCE_LAB';

export type MatchFormat = '1V1' | 'TEAM_VS_TEAM';
export type SyncMode = 'LIVE' | 'TURN_BASED';
export type GameStatus = 'SCHEDULED' | 'LIVE' | 'COMPLETED';

export type SimulatedErrorMode =
  | 'NONE'
  | '409_DUPLICATE_ROLL'
  | '403_SEAT_CAP'
  | '403_FEATURE_GATED'
  | '404_INVALID_SCHOOL_CODE'
  | '429_AI_RATE_LIMIT';

export interface ApiError {
  status: number;
  code: string;
  message: string;
  field?: string;
}

export interface FeatureFlags {
  sms_enabled: boolean;
  live_games_enabled: boolean;
  ai_enabled: boolean;
  advanced_analytics: boolean;
}

export interface SchoolSubscription {
  school_id: string;
  plan_tier: PlanTier;
  status: SubscriptionStatus;
  max_teachers: number;
  max_students: number;
  active_teachers: number;
  active_students: number;
  trial_ends_at: string;
  renews_at: string;
  features: FeatureFlags;
}

export interface School {
  school_id: string;
  school_code: string;
  school_name: string;
  official_email: string;
  phone: string;
  address: string;
  school_start_time: string; // HH:MM
  school_end_time: string;   // HH:MM
  working_days: string[];    // ['Mon', 'Tue', ...]
  require_approval: boolean;
  admin_user_id: string;
  created_at: string;
}

export interface Teacher {
  teacher_id: string;
  school_id: string;
  teacher_name: string;
  address: string;
  class_teaching: number; // 1-10
  is_class_teacher: boolean;
  subject_teaching: string;
  class_strength: number; // Computed dynamically
  phone_number: string;
  teacher_start_time: string;
  teacher_end_time: string;
  is_active: boolean;
  approval_status: ApprovalStatus;
}

export interface Student {
  student_id: string;
  school_id: string;
  student_name: string;
  roll_number: string;
  phone_number: string;
  parent_email: string;
  parent_phone: string;
  class_grade: number; // 1-10
  age: number;
  is_active: boolean;
  approval_status: ApprovalStatus;
  xp: number;
  streak_days: number;
  badges: string[];
}

export interface AuthSession {
  jwt: string;
  role: UserRole;
  school_id: string;
  school_code: string;
  school_name: string;
  user_id: string;
  display_name: string;
  class_grade?: number;
  tier?: GradeTier;
  roll_number?: string;
}

// --- Registration Contracts ---
export interface RegisterSchoolRequest {
  school_name: string;
  official_email: string;
  phone: string;
  address: string;
  school_start_time: string;
  school_end_time: string;
  working_days: string[];
  require_approval: boolean;
}

export interface RegisterSchoolResponse {
  school: School;
  subscription: SchoolSubscription;
  session: AuthSession;
}

export interface RegisterTeacherRequest {
  school_code: string;
  teacher_name: string;
  address: string;
  class_teaching: number;
  is_class_teacher: boolean;
  subject_teaching: string;
  phone_number: string;
  teacher_start_time: string;
  teacher_end_time: string;
}

export interface RegisterTeacherResponse {
  teacher: Teacher;
  session: AuthSession;
}

export interface RegisterStudentRequest {
  school_code: string;
  student_name: string;
  roll_number: string;
  phone_number: string;
  parent_email: string;
  parent_phone: string;
  class_grade: number;
  age: number;
}

export interface RegisterStudentResponse {
  student: Student;
  tier: GradeTier;
  session: AuthSession;
}

// --- Attendance & Alerts ---
export interface AttendanceRecord {
  record_id: string;
  school_id: string;
  student_id: string;
  student_name: string;
  roll_number: string;
  class_grade: number;
  attendance_date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  marked_by: string;
  alert_sent: boolean;
}

export interface NotificationLog {
  log_id: string;
  school_id: string;
  student_id: string;
  student_name: string;
  roll_number: string;
  channel: NotificationChannel;
  recipient: string;
  status: NotificationStatus;
  provider_ref: string;
  message_preview: string;
  created_at: string;
}

export interface AttendancePin {
  pin: string;
  class_grade: number;
  school_id: string;
  expires_at: string;
  created_by: string;
}

export interface MarkAttendanceRequest {
  school_id: string;
  class_grade: number;
  attendance_date: string;
  marked_by: string;
  records: { student_id: string; status: AttendanceStatus }[];
}

export interface MarkAttendanceResponse {
  saved_count: number;
  alerts_queued: number;
  logs: NotificationLog[];
}

export interface StudentAttendanceReport {
  student: Student;
  attendance_percentage: number;
  total_days: number;
  present_days: number;
  absent_days: number;
  late_days: number;
  daily_logs: AttendanceRecord[];
  recent_alerts: NotificationLog[];
}

// --- Question Bank & Contests ---
export interface Question {
  question_id: string;
  school_id: string;
  teacher_id: string;
  class_grade: number;
  subject: string;
  topic_taught: string;
  question_type: QuestionType;
  prompt: string;
  options: string[];
  correct_answer: string;
  marks: number;
}

export interface Contest {
  contest_id: string;
  school_id: string;
  teacher_id: string;
  title: string;
  class_grade: number;
  subject: string;
  topics: string[];
  question_ids: string[];
  start_time: string;
  end_time: string;
  duration_minutes: number;
  status: ContestStatus;
}

export interface TopicAccuracy {
  topic: string;
  correct: number;
  total: number;
  accuracy_pct: number;
}

export interface ContestSubmission {
  submission_id: string;
  school_id: string;
  contest_id: string;
  student_id: string;
  student_name: string;
  roll_number: string;
  answers: Record<string, string>;
  score: number;
  total_marks: number;
  rank: number;
  topic_accuracy: TopicAccuracy[];
  submitted_at: string;
}

export interface ContestReportSummary {
  contest: Contest;
  class_average: number;
  highest_score: number;
  lowest_score: number;
  submissions: ContestSubmission[];
  topic_breakdown: TopicAccuracy[];
}

// --- Teams & Games ---
export interface Team {
  team_id: string;
  school_id: string;
  teacher_id: string;
  class_grade: number;
  team_name: string;
  member_student_ids: string[];
  wins: number;
  losses: number;
}

export interface GameSession {
  game_session_id: string;
  school_id: string;
  teacher_id: string;
  class_grade: number;
  game_type: GameType;
  match_format: MatchFormat;
  sync_mode: SyncMode;
  participant_a_id: string;
  participant_a_name: string;
  participant_b_id: string;
  participant_b_name: string;
  scheduled_start: string;
  scheduled_end: string;
  score_a: number;
  score_b: number;
  current_turn: 'A' | 'B';
  winner_id?: string;
  status: GameStatus;
}

export interface GameMove {
  move_id: string;
  school_id: string;
  game_session_id: string;
  actor_id: string;
  actor_name: string;
  summary: string;
  is_correct: boolean;
  points_delta: number;
  created_at: string;
}

export interface AIDebateTurnRequest {
  school_id: string;
  tier: GradeTier;
  topic: string;
  stance: 'FOR' | 'AGAINST';
  student_input: string;
  turn_number: number;
}

export interface AIDebateTurnResponse {
  ai_response: string;
  feedback: string;
  score_delta: number;
  safety_flagged: boolean;
  safety_reason?: string;
  remaining_quota: number;
}

export interface AIScienceLabRequest {
  school_id: string;
  experiment_id: string;
  parameters: Record<string, number | string>;
  student_question: string;
}

export interface AIScienceLabResponse {
  ai_response: string;
  observation_summary: string;
  safety_note: string;
  remaining_quota: number;
}

// --- Swappable Client Interface ---
export interface IEdTechApiClient {
  registerSchool(req: RegisterSchoolRequest): Promise<RegisterSchoolResponse>;
  registerTeacher(req: RegisterTeacherRequest): Promise<RegisterTeacherResponse>;
  registerStudent(req: RegisterStudentRequest): Promise<RegisterStudentResponse>;
  getSchoolSummary(schoolId: string): Promise<{
    school: School;
    subscription: SchoolSubscription;
    teachers: Teacher[];
    students: Student[];
    notification_logs: NotificationLog[];
  }>;
  toggleMemberActive(schoolId: string, role: 'TEACHER' | 'STUDENT', memberId: string, active: boolean): Promise<void>;
  approveMember(schoolId: string, role: 'TEACHER' | 'STUDENT', memberId: string, status: ApprovalStatus): Promise<void>;
  upgradePlan(schoolId: string, plan: PlanTier): Promise<SchoolSubscription>;
  getClassStrength(schoolId: string, classGrade: number): Promise<number>;
  getClassRoster(schoolId: string, classGrade: number): Promise<Student[]>;
  markAttendance(req: MarkAttendanceRequest): Promise<MarkAttendanceResponse>;
  generateAttendancePin(schoolId: string, classGrade: number, teacherId: string): Promise<AttendancePin>;
  checkInWithPin(schoolId: string, studentId: string, pin: string): Promise<AttendanceRecord>;
  getAttendanceReportByRoll(schoolId: string, rollNumber: string, classGrade?: number): Promise<StudentAttendanceReport>;
  listQuestions(schoolId: string, filters?: { class_grade?: number; subject?: string; topic_taught?: string }): Promise<Question[]>;
  createQuestion(q: Omit<Question, 'question_id'>): Promise<Question>;
  deleteQuestion(schoolId: string, questionId: string): Promise<void>;
  listContests(schoolId: string, classGrade?: number): Promise<Contest[]>;
  createContest(c: Omit<Contest, 'contest_id'>): Promise<Contest>;
  submitContest(contestId: string, studentId: string, answers: Record<string, string>): Promise<ContestSubmission>;
  getContestReport(schoolId: string, contestId: string): Promise<ContestReportSummary>;
  getStudentContestResults(schoolId: string, rollNumber: string): Promise<ContestSubmission[]>;
  listTeams(schoolId: string, classGrade?: number): Promise<Team[]>;
  createTeam(t: Omit<Team, 'team_id' | 'wins' | 'losses'>): Promise<Team>;
  listGameSessions(schoolId: string, classGrade?: number): Promise<GameSession[]>;
  scheduleGame(g: Omit<GameSession, 'game_session_id' | 'score_a' | 'score_b' | 'current_turn' | 'status'>): Promise<GameSession>;
  submitGameMove(sessionId: string, actorId: string, actorName: string, side: 'A' | 'B', summary: string, isCorrect: boolean, pointsDelta: number): Promise<{ session: GameSession; move: GameMove }>;
  runAIDebateTurn(req: AIDebateTurnRequest): Promise<AIDebateTurnResponse>;
  runAIScienceLab(req: AIScienceLabRequest): Promise<AIScienceLabResponse>;
}
