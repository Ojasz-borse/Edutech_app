import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { AuthSession, GradeTier } from '@/api/contracts';
import { gradeToTier, INITIAL_SCHOOL, INITIAL_STUDENTS, INITIAL_TEACHERS } from '@/api/fixtures';

export type DemoPresetKey =
  | 'SCHOOL_ADMIN'
  | 'TEACHER'
  | 'STUDENT_TIER_1'
  | 'STUDENT_TIER_2'
  | 'STUDENT_TIER_3';

interface AuthState {
  session: AuthSession | null;
  setSession: (session: AuthSession | null) => void;
  switchDemoPreset: (preset: DemoPresetKey) => void;
  overrideStudentGrade: (grade: number) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      session: null,
      setSession: (session) => set({ session }),
      switchDemoPreset: (preset) => {
        const school = INITIAL_SCHOOL;
        if (preset === 'SCHOOL_ADMIN') {
          set({
            session: {
              jwt: 'demo.jwt.admin',
              role: 'SCHOOL_ADMIN',
              school_id: school.school_id,
              school_code: school.school_code,
              school_name: school.school_name,
              user_id: school.admin_user_id,
              display_name: 'XYZ Admin',
            },
          });
          return;
        }
        if (preset === 'TEACHER') {
          const teacher = INITIAL_TEACHERS[0];
          set({
            session: {
              jwt: 'demo.jwt.teacher',
              role: 'TEACHER',
              school_id: school.school_id,
              school_code: school.school_code,
              school_name: school.school_name,
              user_id: teacher.teacher_id,
              display_name: teacher.teacher_name,
              class_grade: teacher.class_teaching,
            },
          });
          return;
        }
        const gradeTarget = preset === 'STUDENT_TIER_1' ? 3 : preset === 'STUDENT_TIER_2' ? 6 : 9;
        const student = INITIAL_STUDENTS.find((s) => s.class_grade === gradeTarget) ?? INITIAL_STUDENTS[0];
        const tier: GradeTier = gradeToTier(student.class_grade);
        set({
          session: {
            jwt: `demo.jwt.${student.student_id}`,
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
        });
      },
      overrideStudentGrade: (grade) => {
        const cur = get().session;
        if (!cur || cur.role !== 'STUDENT') return;
        set({
          session: {
            ...cur,
            class_grade: grade,
            tier: gradeToTier(grade),
          },
        });
      },
      logout: () => set({ session: null }),
    }),
    {
      name: 'catalyst-edtech-auth-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
