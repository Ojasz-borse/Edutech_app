import {
  AIDebateTurnRequest,
  AIDebateTurnResponse,
  AIScienceLabRequest,
  AIScienceLabResponse,
  ApiError,
  ApprovalStatus,
  AttendancePin,
  AttendanceRecord,
  AuthSession,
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
  Student,
  StudentAttendanceReport,
  Teacher,
  Team,
} from './contracts';
import { useAuthStore } from '@/store/useAuthStore';

export const CATALYST_API_BASE =
  process.env.EXPO_PUBLIC_CATALYST_API_BASE ||
  'https://edutech-platform-60099791176.development.catalystserverless.in/server';

export const APPSAIL_SOCKET_URL =
  process.env.EXPO_PUBLIC_APPSAIL_SOCKET_URL ||
  'https://appsail-games-50049255769.development.catalystappsail.in';

async function request<T>(
  service: string,
  path: string,
  options: RequestInit = {},
  includeAuth = true
): Promise<T> {
  const jwt = useAuthStore.getState().session?.jwt;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(includeAuth && jwt && !jwt.startsWith('demo.jwt.') && !jwt.startsWith('mock.jwt.')
      ? { 'X-Session-Token': jwt }
      : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  const res = await fetch(`${CATALYST_API_BASE}/${service}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err: ApiError = {
      status: res.status,
      code: data.code || `HTTP_${res.status}`,
      message: data.message || `Request failed with status ${res.status}`,
      field: data.field,
    };
    throw err;
  }
  return data as T;
}

export const catalystClient: IEdTechApiClient & {
  login(identifier: string, password: string, school_code?: string): Promise<{ session: AuthSession }>;
} = {
  async login(identifier: string, password: string, school_code?: string) {
    return request<{ session: AuthSession }>(
      'auth-service',
      '/login',
      {
        method: 'POST',
        body: JSON.stringify({ identifier, password, school_code }),
      },
      false
    );
  },

  async registerSchool(req: RegisterSchoolRequest & { password?: string }): Promise<RegisterSchoolResponse> {
    return request<RegisterSchoolResponse>(
      'auth-service',
      '/register/school',
      {
        method: 'POST',
        body: JSON.stringify(req),
      },
      false
    );
  },

  async registerTeacher(req: RegisterTeacherRequest & { password?: string }): Promise<RegisterTeacherResponse> {
    return request<RegisterTeacherResponse>(
      'auth-service',
      '/register/teacher',
      {
        method: 'POST',
        body: JSON.stringify(req),
      },
      false
    );
  },

  async registerStudent(req: RegisterStudentRequest & { password?: string }): Promise<RegisterStudentResponse> {
    return request<RegisterStudentResponse>(
      'auth-service',
      '/register/student',
      {
        method: 'POST',
        body: JSON.stringify(req),
      },
      false
    );
  },

  async getSchoolSummary(_schoolId: string): Promise<{
    school: School;
    subscription: SchoolSubscription;
    teachers: Teacher[];
    students: Student[];
    notification_logs: NotificationLog[];
  }> {
    return request('school-teacher-service', '/school/summary');
  },

  async toggleMemberActive(_schoolId: string, role: 'TEACHER' | 'STUDENT', memberId: string, active: boolean) {
    await request('school-teacher-service', '/school/members/toggle', {
      method: 'PATCH',
      body: JSON.stringify({ role, member_id: memberId, active }),
    });
  },

  async approveMember(_schoolId: string, role: 'TEACHER' | 'STUDENT', memberId: string, status: ApprovalStatus) {
    await request('school-teacher-service', '/school/members/approve', {
      method: 'PATCH',
      body: JSON.stringify({ role, member_id: memberId, status }),
    });
  },

  async upgradePlan(_schoolId: string, plan: PlanTier): Promise<SchoolSubscription> {
    return request<SchoolSubscription>('billing-service', '/billing/upgrade', {
      method: 'POST',
      body: JSON.stringify({ plan_tier: plan }),
    });
  },

  async getClassStrength(schoolId: string, classGrade: number): Promise<number> {
    const res = await request<{ class_strength: number }>(
      'school-teacher-service',
      `/teacher/class-strength?school_id=${encodeURIComponent(schoolId)}&class_grade=${classGrade}`
    );
    return res.class_strength;
  },

  async getClassRoster(_schoolId: string, classGrade: number): Promise<Student[]> {
    const res = await request<{ students: Student[] }>(
      'school-teacher-service',
      `/teacher/roster?class_grade=${classGrade}`
    );
    return res.students;
  },

  async markAttendance(req: MarkAttendanceRequest): Promise<MarkAttendanceResponse> {
    return request<MarkAttendanceResponse>('attendance-service', '/attendance/mark', {
      method: 'POST',
      body: JSON.stringify(req),
    });
  },

  async generateAttendancePin(_schoolId: string, classGrade: number): Promise<AttendancePin> {
    return request<AttendancePin>('attendance-service', '/attendance/pin', {
      method: 'POST',
      body: JSON.stringify({ class_grade: classGrade }),
    });
  },

  async checkInWithPin(_schoolId: string, _studentId: string, pin: string): Promise<AttendanceRecord> {
    return request<AttendanceRecord>('attendance-service', '/attendance/checkin', {
      method: 'POST',
      body: JSON.stringify({ pin }),
    });
  },

  async getAttendanceReportByRoll(
    _schoolId: string,
    rollNumber: string,
    classGrade?: number
  ): Promise<StudentAttendanceReport> {
    const q = new URLSearchParams({ roll_number: rollNumber });
    if (classGrade) q.set('class_grade', String(classGrade));
    return request<StudentAttendanceReport>('attendance-service', `/attendance/report?${q.toString()}`);
  },

  async listQuestions(
    _schoolId: string,
    filters?: { class_grade?: number; subject?: string; topic_taught?: string }
  ): Promise<Question[]> {
    const q = new URLSearchParams();
    if (filters?.class_grade) q.set('class_grade', String(filters.class_grade));
    if (filters?.subject) q.set('subject', filters.subject);
    if (filters?.topic_taught) q.set('topic_taught', filters.topic_taught);
    const qs = q.toString();
    const res = await request<{ questions: Question[] }>(
      'contest-service',
      `/questions${qs ? `?${qs}` : ''}`
    );
    return res.questions;
  },

  async createQuestion(q: Omit<Question, 'question_id'>): Promise<Question> {
    return request<Question>('contest-service', '/questions', {
      method: 'POST',
      body: JSON.stringify(q),
    });
  },

  async deleteQuestion(_schoolId: string, questionId: string): Promise<void> {
    await request('contest-service', `/questions/${encodeURIComponent(questionId)}`, {
      method: 'DELETE',
    });
  },

  async listContests(_schoolId: string, classGrade?: number): Promise<Contest[]> {
    const qs = classGrade ? `?class_grade=${classGrade}` : '';
    const res = await request<{ contests: Contest[] }>('contest-service', `/contests${qs}`);
    return res.contests;
  },

  async createContest(c: Omit<Contest, 'contest_id'>): Promise<Contest> {
    return request<Contest>('contest-service', '/contests', {
      method: 'POST',
      body: JSON.stringify(c),
    });
  },

  async submitContest(
    contestId: string,
    _studentId: string,
    answers: Record<string, string>
  ): Promise<ContestSubmission> {
    return request<ContestSubmission>('contest-service', `/contests/${encodeURIComponent(contestId)}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  },

  async getContestReport(_schoolId: string, contestId: string): Promise<ContestReportSummary> {
    return request<ContestReportSummary>('contest-service', `/contests/${encodeURIComponent(contestId)}/report`);
  },

  async getStudentContestResults(_schoolId: string, rollNumber: string): Promise<ContestSubmission[]> {
    const res = await request<{ submissions: ContestSubmission[] }>(
      'contest-service',
      `/contests/results?roll_number=${encodeURIComponent(rollNumber)}`
    );
    return res.submissions;
  },

  async listTeams(_schoolId: string, classGrade?: number): Promise<Team[]> {
    const qs = classGrade ? `?class_grade=${classGrade}` : '';
    const res = await request<{ teams: Team[] }>('game-service', `/teams${qs}`);
    return res.teams;
  },

  async createTeam(t: Omit<Team, 'team_id' | 'wins' | 'losses'>): Promise<Team> {
    return request<Team>('game-service', '/teams', {
      method: 'POST',
      body: JSON.stringify(t),
    });
  },

  async listGameSessions(_schoolId: string, classGrade?: number): Promise<GameSession[]> {
    const qs = classGrade ? `?class_grade=${classGrade}` : '';
    const res = await request<{ sessions: GameSession[] }>('game-service', `/games/schedule${qs}`);
    return res.sessions;
  },

  async scheduleGame(
    g: Omit<GameSession, 'game_session_id' | 'score_a' | 'score_b' | 'current_turn' | 'status'>
  ): Promise<GameSession> {
    return request<GameSession>('game-service', '/games/schedule', {
      method: 'POST',
      body: JSON.stringify(g),
    });
  },

  async submitGameMove(
    sessionId: string,
    actorId: string,
    actorName: string,
    side: 'A' | 'B',
    summary: string,
    isCorrect: boolean,
    pointsDelta: number
  ): Promise<{ session: GameSession; move: GameMove }> {
    return request<{ session: GameSession; move: GameMove }>(
      'game-service',
      `/games/${encodeURIComponent(sessionId)}/move`,
      {
        method: 'POST',
        body: JSON.stringify({
          actor_id: actorId,
          actor_name: actorName,
          side,
          summary,
          is_correct: isCorrect,
          points_delta: pointsDelta,
        }),
      }
    );
  },

  async runAIDebateTurn(req: AIDebateTurnRequest): Promise<AIDebateTurnResponse> {
    return request<AIDebateTurnResponse>('ai-service', '/ai/debate-turn', {
      method: 'POST',
      body: JSON.stringify(req),
    });
  },

  async runAIScienceLab(req: AIScienceLabRequest): Promise<AIScienceLabResponse> {
    return request<AIScienceLabResponse>('ai-service', '/ai/science-lab', {
      method: 'POST',
      body: JSON.stringify(req),
    });
  },
};
