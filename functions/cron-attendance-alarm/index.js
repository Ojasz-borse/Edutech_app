const zcatalyst = require('zcatalyst-sdk-node');
const { safeJsonParse } = require('./_shared/constants');
const { escapeZcql, unwrapRows, updateRow, zcqlQuery } = require('./_shared/catalystAdapter');

function getCurrentIstDayAndMinutes() {
  const ist = new Date(Date.now() + 5.5 * 3600 * 1000);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayName = days[ist.getUTCDay()];
  const minutes = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  const dateStr = ist.toISOString().slice(0, 10);
  return { dayName, minutes, dateStr };
}

function parseHhMmToMinutes(hhmm) {
  const [h, m] = String(hhmm || '08:30').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

module.exports = async (_cronDetails, context) => {
  try {
    const app = zcatalyst.initialize(context);
    const { dayName, minutes, dateStr } = getCurrentIstDayAndMinutes();

    // 1. Check schools where school_start_time + 30m has passed and attendance is unmarked
    const schoolRows = await zcqlQuery(app, 'SELECT * FROM schools');
    const schools = unwrapRows(schoolRows, 'schools');

    for (const sch of schools) {
      const workingDays = safeJsonParse(sch.working_days_json, []);
      if (!workingDays.includes(dayName)) continue;

      const startMins = parseHhMmToMinutes(sch.school_start_time);
      if (minutes < startMins + 30) continue;

      const attRows = await zcqlQuery(
        app,
        `SELECT ROWID FROM attendance_records WHERE school_id = '${escapeZcql(String(sch.ROWID))}' AND attendance_date = '${escapeZcql(dateStr)}' LIMIT 1`
      );
      if (attRows.length === 0) {
        console.log(`[cron-attendance-alarm] Attendance unmarked for school ${sch.school_code} (${sch.school_name}) on ${dateStr}`);
      }
    }

    // 2. Retry failed notification_logs (max 3 retries)
    const failedRows = await zcqlQuery(
      app,
      `SELECT * FROM notification_logs WHERE status = 'FAILED' AND retry_count < 3 LIMIT 50`
    );
    const failed = unwrapRows(failedRows, 'notification_logs');
    for (const log of failed) {
      await updateRow(app, 'notification_logs', {
        ROWID: log.ROWID,
        retry_count: Number(log.retry_count || 0) + 1,
      });
    }

    context.closeWithSuccess();
  } catch (err) {
    console.error('[cron-attendance-alarm] Error:', err);
    context.closeWithFailure();
  }
};
