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
  secondaryAccent: string;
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
    tagline: 'Bright colors, bouncy animations & fun rewards!',
    bg: '#FFFBEB', // Warm sunny cream
    surface: '#FFFFFF',
    surfaceAlt: '#FEF3C7',
    border: '#FCD34D',
    primary: '#F97316', // Cheerful orange
    primaryText: '#FFFFFF',
    accent: '#06B6D4', // Bright cyan
    secondaryAccent: '#EC4899', // Playful pink
    ink: '#1E293B',
    muted: '#64748B',
    cardRadius: 26,
    minTouchHeight: 62,
    titleSize: 23,
    bodySize: 16,
    showXpBar: false,
    showTelemetry: false,
    availableGames: ['FRACTION_PIZZA', 'TUG_OF_WAR', 'CASTLE_CONQUEROR', 'AI_DEBATE'],
  },
  2: {
    tier: 2,
    name: 'Quest & Arena',
    gradeRange: 'Grades 5–8',
    tagline: 'Level up XP, crush streaks & dominate the arena!',
    bg: '#F3E8FF', // Vibrant violet-tinted arena
    surface: '#FFFFFF',
    surfaceAlt: '#EDE9FE',
    border: '#C4B5FD',
    primary: '#7C3AED', // Electric violet
    primaryText: '#FFFFFF',
    accent: '#10B981', // Emerald XP
    secondaryAccent: '#F59E0B', // Gold streak
    ink: '#1E1B4B',
    muted: '#5B21B6',
    cardRadius: 18,
    minTouchHeight: 50,
    titleSize: 20,
    bodySize: 15,
    showXpBar: true,
    showTelemetry: false,
    availableGames: ['TUG_OF_WAR', 'CASTLE_CONQUEROR', 'AI_DEBATE', 'AI_SCIENCE_LAB'],
  },
  3: {
    tier: 3,
    name: 'Academic & STEM Pro',
    gradeRange: 'Grades 9–10',
    tagline: 'Precision telemetry, STEM labs & board-level prep',
    bg: '#0B1120', // Deep sleek slate
    surface: '#162032',
    surfaceAlt: '#1E293B',
    border: '#293548',
    primary: '#38BDF8', // Crisp cyan
    primaryText: '#0B1120',
    accent: '#34D399', // Emerald telemetry
    secondaryAccent: '#818CF8', // Indigo accent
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
  if (grade <= 8) return TIER_THEMES[2];
  return TIER_THEMES[3];
}
