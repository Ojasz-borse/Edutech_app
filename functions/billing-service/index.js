const crypto = require('crypto');
const { createExpressApp } = require('./_shared/createApp');
const { ApiError, asyncHandler } = require('./_shared/errors');
const { authMiddleware, requireRole } = require('./_shared/authMiddleware');
const { tenantGuard } = require('./_shared/tenantGuard');
const { getSchoolSubscription } = require('./_shared/subscriptionGuard');
const { PLAN_CATALOG, toCatalystDatetime } = require('./_shared/constants');
const { escapeZcql, getCatalystApp, updateRow, zcqlQuery } = require('./_shared/catalystAdapter');

function verifyWebhookSignature(req) {
  const secret = process.env.BILLING_WEBHOOK_SECRET;
  if (!secret) return true; // Allow in local dev if secret not configured
  const sig = req.headers['x-zoho-webhook-signature'] || req.headers['x-webhook-signature'] || '';
  const expected = crypto.createHmac('sha256', secret).update(JSON.stringify(req.body)).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(String(sig)), Buffer.from(expected));
}

async function applyPlanUpdate(catalystApp, schoolId, planTier, statusOverride) {
  const spec = PLAN_CATALOG[planTier];
  if (!spec) throw new ApiError(400, 'INVALID_PLAN', `Unknown plan tier: ${planTier}`);

  const sub = await getSchoolSubscription(catalystApp, schoolId);
  if (!sub) throw new ApiError(404, 'NOT_FOUND', 'Subscription record not found.');

  const nextStatus = statusOverride || (planTier === 'STARTER' ? 'TRIAL' : 'ACTIVE');
  const nextRenew = new Date(Date.now() + 30 * 86400 * 1000);

  await updateRow(catalystApp, 'school_subscriptions', {
    ROWID: sub.ROWID,
    plan_tier: planTier,
    status: nextStatus,
    max_teachers: spec.maxTeachers,
    max_students: spec.maxStudents,
    features_json: JSON.stringify(spec.features),
    renews_at: toCatalystDatetime(nextRenew),
  });

  const [teacherRows, studentRows] = await Promise.all([
    zcqlQuery(catalystApp, `SELECT ROWID FROM teachers WHERE school_id = '${escapeZcql(schoolId)}' AND is_active = true`),
    zcqlQuery(catalystApp, `SELECT ROWID FROM students WHERE school_id = '${escapeZcql(schoolId)}' AND is_active = true`),
  ]);

  return {
    school_id: schoolId,
    plan_tier: planTier,
    status: nextStatus,
    max_teachers: spec.maxTeachers,
    max_students: spec.maxStudents,
    active_teachers: teacherRows.length,
    active_students: studentRows.length,
    trial_ends_at: sub.trial_ends_at,
    renews_at: nextRenew.toISOString(),
    features: spec.features,
  };
}

const app = createExpressApp((router) => {
  // POST /billing/webhook (Zoho Billing / Payment Gateway)
  router.post(
    '/billing/webhook',
    asyncHandler(async (req, res) => {
      if (!verifyWebhookSignature(req)) {
        throw new ApiError(401, 'INVALID_WEBHOOK_SIGNATURE', 'Webhook signature verification failed.');
      }

      const { event_type, school_id, plan_tier } = req.body || {};
      if (!school_id) throw new ApiError(400, 'VALIDATION_ERROR', 'school_id is required.');

      const catalystApp = getCatalystApp(req);
      let status = 'ACTIVE';
      if (event_type === 'subscription_expired' || event_type === 'payment_failed') {
        status = 'GRACE_PERIOD';
      } else if (event_type === 'subscription_cancelled') {
        status = 'SUSPENDED';
      }

      const updated = await applyPlanUpdate(catalystApp, String(school_id), plan_tier || 'GROWTH', status);
      res.json({ received: true, subscription: updated });
    })
  );

  router.use(authMiddleware, tenantGuard);

  // GET /school/subscription
  router.get(
    '/school/subscription',
    requireRole('SCHOOL_ADMIN'),
    asyncHandler(async (req, res) => {
      const catalystApp = getCatalystApp(req);
      const sub = await getSchoolSubscription(catalystApp, req.schoolId);
      if (!sub) throw new ApiError(404, 'NOT_FOUND', 'Subscription not found.');

      const [teacherRows, studentRows] = await Promise.all([
        zcqlQuery(catalystApp, `SELECT ROWID FROM teachers WHERE school_id = '${escapeZcql(req.schoolId)}' AND is_active = true`),
        zcqlQuery(catalystApp, `SELECT ROWID FROM students WHERE school_id = '${escapeZcql(req.schoolId)}' AND is_active = true`),
      ]);

      res.json({
        school_id: req.schoolId,
        plan_tier: sub.plan_tier,
        status: sub.status,
        max_teachers: Number(sub.max_teachers),
        max_students: Number(sub.max_students),
        active_teachers: teacherRows.length,
        active_students: studentRows.length,
        trial_ends_at: sub.trial_ends_at,
        renews_at: sub.renews_at,
        features: sub.features,
      });
    })
  );

  // POST /billing/upgrade
  router.post(
    '/billing/upgrade',
    requireRole('SCHOOL_ADMIN'),
    asyncHandler(async (req, res) => {
      const { plan_tier } = req.body || {};
      if (!['STARTER', 'GROWTH', 'PRO'].includes(plan_tier)) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'plan_tier must be STARTER, GROWTH, or PRO.');
      }

      const catalystApp = getCatalystApp(req);
      const updated = await applyPlanUpdate(catalystApp, req.schoolId, plan_tier);
      res.json(updated);
    })
  );
});

module.exports = app;
