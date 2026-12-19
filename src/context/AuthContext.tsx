import React, { createContext, useContext } from 'react';
import { AuthSession } from '@/api/contracts';
import { DemoPresetKey, useAuthStore } from '@/store/useAuthStore';

interface AuthContextValue {
  session: AuthSession | null;
  setSession: (session: AuthSession | null) => void;
  switchDemoPreset: (preset: DemoPresetKey) => void;
  overrideStudentGrade: (grade: number) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const store = useAuthStore();
  return <AuthContext.Provider value={store}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  const fallback = useAuthStore();
  return ctx ?? fallback;
}
