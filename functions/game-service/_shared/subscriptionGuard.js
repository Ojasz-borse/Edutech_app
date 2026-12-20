const { ApiError } = require('./errors');
const { safeJsonParse, PLAN_CATALOG } = require('./constants');
const { escapeZcql, getCatalystApp, unwrapRows, zcqlQuery } = require('./catalystAdapter');

async function getSchoolSubscription(app, schoolId) {
  const rows = await zcqlQuery(
    app,
    `SELECT * FROM school_subscriptions WHERE school_id = '${escapeZcql(schoolId)}'`
  );
  const sub = unwrapRows(rows, 'school_subscriptions')[0];
  if (!sub) return null;

  const catalog = PLAN_CATALOG[sub.plan_tier] || PLAN_CATALOG.STARTER;
  const features = safeJsonParse(sub.features_json, catalog.features);
  return {
    ...sub,
    features,
  };
}

/**
 * Middleware factory: verifies school subscription is TRIAL or ACTIVE (or allows GRACE_PERIOD for reads)
 * and optionally checks a feature flag ('sms_enabled', 'live_games_enabled', 'ai_enabled', 'advanced_analytics').
 */
function requireSubscription({ featureFlag = null, allowGraceRead = false } = {}) {
  return async (req, _res, next) => {
    try {
      const app = getCatalystApp(req);
      const schoolId = req.schoolId || req.auth?.school_id;
      const sub = await getSchoolSubscription(app, schoolId);

      if (!sub) {
        return next(new ApiError(403, 'NO_SUBSCRIPTION', 'No active school subscription found.'));
      }

      const validStatuses = allowGraceRead ? ['TRIAL', 'ACTIVE', 'GRACE_PERIOD'] : ['TRIAL', 'ACTIVE'];
      if (!validStatuses.includes(sub.status)) {
        return next(
          new ApiError(
            403,
            'SUBSCRIPTION_INACTIVE',
            `School subscription is ${sub.status}. Please renew to continue.`
          )
        );
      }

      if (featureFlag && !sub.features?.[featureFlag]) {
        return next(
          new ApiError(
            403,
            'FEATURE_GATED',
            `This feature (${featureFlag}) requires upgrading your school subscription plan.`
          )
        );
      }

      req.subscription = sub;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = {
  getSchoolSubscription,
  requireSubscription,
};
