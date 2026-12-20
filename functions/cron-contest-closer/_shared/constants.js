const PLAN_CATALOG = {
  STARTER: {
    label: 'Starter (14-Day Trial)',
    priceMonthlyInr: 0,
    maxTeachers: 10,
    maxStudents: 100,
    features: {
      sms_enabled: false,
      live_games_enabled: false,
      ai_enabled: false,
      advanced_analytics: false,
    },
  },
  GROWTH: {
    label: 'Growth',
    priceMonthlyInr: 4999,
    maxTeachers: 50,
    maxStudents: 500,
    features: {
      sms_enabled: true,
      live_games_enabled: true,
      ai_enabled: false,
      advanced_analytics: false,
    },
  },
  PRO: {
    label: 'Pro Institution',
    priceMonthlyInr: 12999,
    maxTeachers: 999,
    maxStudents: 5000,
    features: {
      sms_enabled: true,
      live_games_enabled: true,
      ai_enabled: true,
      advanced_analytics: true,
    },
  },
};

function gradeToTier(grade) {
  const g = Number(grade);
  if (g <= 4) return 1;
  if (g <= 7) return 2;
  return 3;
}

/**
 * Catalyst Data Store datetime columns expect 'YYYY-MM-DD HH:mm:ss'
 */
function toCatalystDatetime(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 19).replace('T', ' ');
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

function safeJsonParse(str, fallback) {
  if (!str) return fallback;
  if (typeof str !== 'string') return str;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

module.exports = {
  PLAN_CATALOG,
  gradeToTier,
  toCatalystDatetime,
  safeJsonParse,
};
