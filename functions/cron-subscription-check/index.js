const zcatalyst = require('zcatalyst-sdk-node');
const { toCatalystDatetime } = require('./_shared/constants');
const { unwrapRows, updateRow, zcqlQuery } = require('./_shared/catalystAdapter');

module.exports = async (_cronDetails, context) => {
  try {
    const app = zcatalyst.initialize(context);
    const now = toCatalystDatetime(new Date());

    // 1. Move expired TRIAL / ACTIVE plans to 7-day GRACE_PERIOD
    const expiredRows = await zcqlQuery(
      app,
      `SELECT ROWID FROM school_subscriptions WHERE status IN ('TRIAL', 'ACTIVE') AND renews_at < '${now}'`
    );
    const graceEnd = toCatalystDatetime(new Date(Date.now() + 7 * 86400 * 1000));
    for (const sub of unwrapRows(expiredRows, 'school_subscriptions')) {
      await updateRow(app, 'school_subscriptions', {
        ROWID: sub.ROWID,
        status: 'GRACE_PERIOD',
        grace_ends_at: graceEnd,
      });
    }

    // 2. Move expired GRACE_PERIOD plans to SUSPENDED
    const graceRows = await zcqlQuery(
      app,
      `SELECT ROWID FROM school_subscriptions WHERE status = 'GRACE_PERIOD' AND grace_ends_at < '${now}'`
    );
    for (const sub of unwrapRows(graceRows, 'school_subscriptions')) {
      await updateRow(app, 'school_subscriptions', {
        ROWID: sub.ROWID,
        status: 'SUSPENDED',
      });
    }

    console.log(
      `[cron-subscription-check] Moved ${expiredRows.length} to GRACE_PERIOD, ${graceRows.length} to SUSPENDED.`
    );
    context.closeWithSuccess();
  } catch (err) {
    console.error('[cron-subscription-check] Error:', err);
    context.closeWithFailure();
  }
};
