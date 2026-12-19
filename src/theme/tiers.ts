import { GameType, GradeTier } from '@/api/contracts';

export interface TierTheme {
  tier: GradeTier;
  name: string;
  gradeRange: string;
  tagline: string;
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  primary: string;
  primaryText: string;
  accent: string;
  ink: string;
  muted: string;
  cardRadius: number;
  minTouchHeight: number;
  titleSize: number;
  bodySize: number;
  showXpBar: boolean;
  showTelemetry: boolean;
  availableGames: GameType[];
}

export const TIER_THEMES: Record<GradeTier, TierTheme> = {
  1: {
    tier: 1,
    name: 'Playful Explorers',
    gradeRange: 'Grades 1–4',
    tagline: 'Bright colors, big buttons & fun rewards!',
    bg: '#FFFBEB', // Warm sunny cream
    surface: '#FFFFFF',
    surfaceAlt: '#FEF3C7',
    border: '#FDE68A',
    primary: '#F97316', // Cheerful orange
    primaryText: '#FFFFFF',
    accent: '#06B6D4', // Bright cyan
    ink: '#1E293B',
    muted: '#64748B',
    cardRadius: 24,
    minTouchHeight: 60, // >= 56dp
    titleSize: 22,
    bodySize: 16,
    showXpBar: false,
    showTelemetry: false,
    availableGames: ['FRACTION_PIZZA', 'TUG_OF_WAR', 'CASTLE_CONQUEROR', 'AI_DEBATE'],
  },
  2: {
    tier: 2,
    name: 'Quest & Arena',
    gradeRange: 'Grades 5–7',
    tagline: 'Earn XP, climb streaks & unlock badges',
    bg: '#F5F3FF', // Soft violet tint
    surface: '#FFFFFF',
    surfaceAlt: '#EDE9FE',
    border: '#DDD6FE',
    primary: '#7C3AED', // Energetic violet
    primaryText: '#FFFFFF',
    accent: '#10B981', // Emerald XP accent
    ink: '#1E1B4B',
    muted: '#5B21B6',
    cardRadius: 18,
    minTouchHeight: 50,
    titleSize: 20,
    bodySize: 15,
    showXpBar: true,
    showTelemetry: false,
    availableGames: ['TUG_OF_WAR', 'CASTLE_CONQUEROR', 'AI_DEBATE'],
  },
  3: {
    tier: 3,
    name: 'Academic & Lab',
    gradeRange: 'Grades 8–10',
    tagline: 'Precision telemetry, STEM labs & structured debate',
    bg: '#0F172A', // Sleek dark slate lab
    surface: '#1E293B',
    surfaceAlt: '#334155',
    border: '#334155',
    primary: '#38BDF8', // Cyan telemetry accent
    primaryText: '#0F172A',
    accent: '#34D399',
    ink: '#F8FAFC',
    muted: '#94A3B8',
    cardRadius: 12,
    minTouchHeight: 46,
    titleSize: 18,
    bodySize: 14,
    showXpBar: true,
    showTelemetry: true,
    availableGames: ['TUG_OF_WAR', 'CASTLE_CONQUEROR', 'AI_DEBATE', 'AI_SCIENCE_LAB'],
  },
};

export const SAAS_THEME = {
  bg: '#F8FAFC',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  ink: '#0F172A',
  muted: '#64748B',
  primary: '#1D4ED8',
  primarySoft: '#EFF6FF',
  success: '#059669',
  successSoft: '#ECFDF5',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
  danger: '#DC2626',
  dangerSoft: '#FEF2F2',
};

export function getTierTheme(grade?: number): TierTheme {
  if (!grade || grade <= 4) return TIER_THEMES[1];
  if (grade <= 7) return TIER_THEMES[2];
  return TIER_THEMES[3];
}
