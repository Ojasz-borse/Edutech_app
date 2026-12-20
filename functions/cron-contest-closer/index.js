const zcatalyst = require('zcatalyst-sdk-node');
const { toCatalystDatetime } = require('./_shared/constants');
const { unwrapRows, updateRow, zcqlQuery } = require('./_shared/catalystAdapter');

module.exports = async (_cronDetails, context) => {
  try {
    const app = zcatalyst.initialize(context);
    const now = toCatalystDatetime(new Date());

    const rows = await zcqlQuery(
      app,
      `SELECT ROWID, end_time, status FROM contests WHERE status IN ('SCHEDULED', 'ACTIVE') AND end_time <= '${now}'`
    );
    const expired = unwrapRows(rows, 'contests');

    for (const c of expired) {
      await updateRow(app, 'contests', { ROWID: c.ROWID, status: 'COMPLETED' });
    }

    console.log(`[cron-contest-closer] Closed ${expired.length} expired contests.`);
    context.closeWithSuccess();
  } catch (err) {
    console.error('[cron-contest-closer] Error:', err);
    context.closeWithFailure();
  }
};
