const nodemailer = require('nodemailer');
const { createExpressApp } = require('./_shared/createApp');
const { ApiError, asyncHandler } = require('./_shared/errors');
const { authMiddleware, requireRole } = require('./_shared/authMiddleware');
const { tenantGuard } = require('./_shared/tenantGuard');
const { requireSubscription } = require('./_shared/subscriptionGuard');
const { safeJsonParse } = require('./_shared/constants');
const {
  escapeZcql,
  getCatalystApp,
  getCacheSegment,
  insertRow,
  unwrapRows,
  updateRow,
  zcqlQuery,
} = require('./_shared/catalystAdapter');

async function sendParentSms(toPhone, body) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;

  if (!sid || !token || !from) {
    return { status: 'FAILED', provider_ref: 'MISSING_TWILIO_CONFIG' };
  }

  try {
    const auth = Buffer.from(`${sid}:${token}`).toString('base64');
    const params = new URLSearchParams({ To: toPhone, From: from, Body: body });
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });
    const json = await res.json();
    if (!res.ok) {
      return { status: 'FAILED', provider_ref: json.message || `HTTP_${res.status}` };
    }
    return { status: 'SENT', provider_ref: json.sid || `TW_${Date.now()}` };
  } catch (err) {
    return { status: 'FAILED', provider_ref: err.message };
  }
}

async function sendParentEmail(toEmail, subject, text) {
  const host = process.env.ZOHO_MAIL_SMTP_HOST;
  const user = process.env.ZOHO_MAIL_USER;
  const pass = process.env.ZOHO_MAIL_PASS;

  if (!host || !user || !pass) {
    return { status: 'FAILED', provider_ref: 'MISSING_SMTP_CONFIG' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.ZOHO_MAIL_SMTP_PORT || 465),
      secure: true,
      auth: { user, pass },
    });
    const info = await transporter.sendMail({
      from: process.env.ZOHO_MAIL_FROM || user,
      to: toEmail,
      subject,
      text,
    });
    return { status: 'SENT', provider_ref: info.messageId || `ZM_${Date.now()}` };
  } catch (err) {
    return { status: 'FAILED', provider_ref: err.message };
  }
}

const app = createExpressApp((router) => {
  router.use(authMiddleware, tenantGuard);

  // POST /attendance/mark
  router.post(
    '/attendance/mark',
    requireRole('TEACHER', 'SCHOOL_ADMIN'),
    requireSubscription(),
    asyncHandler(async (req, res) => {
      const { class_grade, attendance_date, marked_by, records } = req.body || {};
      if (!class_grade || !attendance_date || !Array.isArray(records) || records.length === 0) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'class_grade, attendance_date, and records[] are required.');
      }

      const catalystApp = getCatalystApp(req);
      const schoolId = req.schoolId;
      const smsEnabled = Boolean(req.subscription?.features?.sms_enabled);
      const logs = [];

      for (const rec of records) {
        const stuRows = await zcqlQuery(
          catalystApp,
          `SELECT * FROM students WHERE ROWID = ${Number(rec.student_id)} AND school_id = '${escapeZcql(schoolId)}'`
        );
        const stu = unwrapRows(stuRows, 'students')[0];
        if (!stu) continue;

        const alertNeeded = rec.status === 'ABSENT' || rec.status === 'LATE';
        const existingRows = await zcqlQuery(
          catalystApp,
          `SELECT ROWID FROM attendance_records WHERE school_id = '${escapeZcql(schoolId)}' AND student_id = '${escapeZcql(String(stu.ROWID))}' AND attendance_date = '${escapeZcql(attendance_date)}'`
        );
        const existing = unwrapRows(existingRows, 'attendance_records')[0];

        if (existing) {
          await updateRow(catalystApp, 'attendance_records', {
            ROWID: existing.ROWID,
            status: rec.status,
            marked_by: marked_by || req.auth.display_name,
            alert_sent: alertNeeded,
          });
        } else {
          await insertRow(catalystApp, 'attendance_records', {
            school_id: schoolId,
            student_id: String(stu.ROWID),
            student_name: stu.student_name,
            roll_number: stu.roll_number,
            class_grade: Number(class_grade),
            attendance_date,
            status: rec.status,
            marked_by: marked_by || req.auth.display_name,
            alert_sent: alertNeeded,
          });
        }

        if (alertNeeded) {
          const msg = `[Parent Alarm] ${stu.student_name} (Roll ${stu.roll_number}, Class ${class_grade}) was marked ${rec.status} on ${attendance_date}.`;

          if (smsEnabled && stu.parent_phone) {
            const smsRes = await sendParentSms(stu.parent_phone, msg);
            const smsRow = await insertRow(catalystApp, 'notification_logs', {
              school_id: schoolId,
              student_id: String(stu.ROWID),
              student_name: stu.student_name,
              roll_number: stu.roll_number,
              channel: 'SMS',
              recipient: stu.parent_phone,
              status: smsRes.status,
              provider_ref: smsRes.provider_ref,
              message_preview: msg,
              retry_count: 0,
            });
            logs.push({
              log_id: String(smsRow.ROWID),
              school_id: schoolId,
              student_id: String(stu.ROWID),
              student_name: stu.student_name,
              roll_number: stu.roll_number,
              channel: 'SMS',
              recipient: stu.parent_phone,
              status: smsRes.status,
              provider_ref: smsRes.provider_ref,
              message_preview: msg,
              created_at: new Date().toISOString(),
            });
          }

          if (stu.parent_email) {
            const emailRes = await sendParentEmail(
              stu.parent_email,
              `Attendance Alert: ${stu.student_name} (${rec.status})`,
              msg
            );
            const emailRow = await insertRow(catalystApp, 'notification_logs', {
              school_id: schoolId,
              student_id: String(stu.ROWID),
              student_name: stu.student_name,
              roll_number: stu.roll_number,
              channel: 'EMAIL',
              recipient: stu.parent_email,
              status: emailRes.status,
              provider_ref: emailRes.provider_ref,
              message_preview: msg,
              retry_count: 0,
            });
            logs.push({
              log_id: String(emailRow.ROWID),
              school_id: schoolId,
              student_id: String(stu.ROWID),
              student_name: stu.student_name,
              roll_number: stu.roll_number,
              channel: 'EMAIL',
              recipient: stu.parent_email,
              status: emailRes.status,
              provider_ref: emailRes.provider_ref,
              message_preview: msg,
              created_at: new Date().toISOString(),
            });
          }
        }
      }

      res.json({
        saved_count: records.length,
        alerts_queued: logs.length,
        logs,
      });
    })
  );

  // POST /attendance/pin
  router.post(
    '/attendance/pin',
    requireRole('TEACHER', 'SCHOOL_ADMIN'),
    requireSubscription(),
    asyncHandler(async (req, res) => {
      const classGrade = Number(req.body?.class_grade || req.auth.class_grade);
      if (!classGrade) throw new ApiError(400, 'VALIDATION_ERROR', 'class_grade is required.');

      const pin = String(Math.floor(1000 + Math.random() * 9000));
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
      const payload = {
        pin,
        class_grade: classGrade,
        school_id: req.schoolId,
        expires_at: expiresAt,
        created_by: req.auth.user_id,
      };

      const catalystApp = getCatalystApp(req);
      const segment = await getCacheSegment(catalystApp, 'attendance_pins');
      await segment.put(`pin:${req.schoolId}:${classGrade}`, JSON.stringify(payload), 1); // 1 hour max in Catalyst, enforced via expires_at

      res.json(payload);
    })
  );

  // POST /attendance/checkin
  router.post(
    '/attendance/checkin',
    requireRole('STUDENT'),
    requireSubscription(),
    asyncHandler(async (req, res) => {
      const pinCode = String(req.body?.pin || '').trim();
      if (!pinCode) throw new ApiError(400, 'VALIDATION_ERROR', '4-digit PIN is required.');

      const catalystApp = getCatalystApp(req);
      const stuRows = await zcqlQuery(
        catalystApp,
        `SELECT * FROM students WHERE ROWID = ${Number(req.auth.user_id)} AND school_id = '${escapeZcql(req.schoolId)}'`
      );
      const stu = unwrapRows(stuRows, 'students')[0];
      if (!stu) throw new ApiError(404, 'STUDENT_NOT_FOUND', 'Student profile not found.');

      const segment = await getCacheSegment(catalystApp, 'attendance_pins');
      const cached = await segment.getValue(`pin:${req.schoolId}:${stu.class_grade}`);
      const activePin = safeJsonParse(cached, null);

      if (!activePin || activePin.pin !== pinCode) {
        throw new ApiError(400, 'INVALID_PIN', 'Invalid 4-digit PIN. Ask your teacher for the active class PIN.');
      }
      if (new Date(activePin.expires_at).getTime() < Date.now()) {
        throw new ApiError(400, 'PIN_EXPIRED', 'This 5-minute check-in PIN has expired.');
      }

      const today = new Date().toISOString().slice(0, 10);
      const inserted = await insertRow(catalystApp, 'attendance_records', {
        school_id: req.schoolId,
        student_id: String(stu.ROWID),
        student_name: stu.student_name,
        roll_number: stu.roll_number,
        class_grade: Number(stu.class_grade),
        attendance_date: today,
        status: 'PRESENT',
        marked_by: 'Student Self Check-In (PIN)',
        alert_sent: false,
      });

      res.json({
        record_id: String(inserted.ROWID),
        school_id: req.schoolId,
        student_id: String(stu.ROWID),
        student_name: stu.student_name,
        roll_number: stu.roll_number,
        class_grade: Number(stu.class_grade),
        attendance_date: today,
        status: 'PRESENT',
        marked_by: 'Student Self Check-In (PIN)',
        alert_sent: false,
      });
    })
  );

  // GET /attendance/report?roll_number=X&class_grade=Y
  router.get(
    '/attendance/report',
    requireSubscription({ allowGraceRead: true }),
    asyncHandler(async (req, res) => {
      const rollNumber = String(req.query.roll_number || req.auth.roll_number || '').trim();
      if (!rollNumber) throw new ApiError(400, 'VALIDATION_ERROR', 'roll_number is required.');

      const classGrade = req.query.class_grade ? Number(req.query.class_grade) : null;
      const catalystApp = getCatalystApp(req);

      let sql = `SELECT * FROM students WHERE school_id = '${escapeZcql(req.schoolId)}' AND roll_number = '${escapeZcql(rollNumber)}'`;
      if (classGrade) sql += ` AND class_grade = ${classGrade}`;

      const stuRows = await zcqlQuery(catalystApp, sql);
      const stu = unwrapRows(stuRows, 'students')[0];
      if (!stu) {
        throw new ApiError(404, 'ROLL_NOT_FOUND', `No student found with Roll Number "${rollNumber}".`);
      }

      const [attRows, alertRows] = await Promise.all([
        zcqlQuery(
          catalystApp,
          `SELECT * FROM attendance_records WHERE school_id = '${escapeZcql(req.schoolId)}' AND student_id = '${escapeZcql(String(stu.ROWID))}' ORDER BY attendance_date DESC`
        ),
        zcqlQuery(
          catalystApp,
          `SELECT * FROM notification_logs WHERE school_id = '${escapeZcql(req.schoolId)}' AND student_id = '${escapeZcql(String(stu.ROWID))}' ORDER BY CREATEDTIME DESC LIMIT 20`
        ),
      ]);

      const daily_logs = unwrapRows(attRows, 'attendance_records').map((r) => ({
        record_id: String(r.ROWID),
        school_id: String(r.school_id),
        student_id: String(r.student_id),
        student_name: r.student_name,
        roll_number: r.roll_number,
        class_grade: Number(r.class_grade),
        attendance_date: r.attendance_date,
        status: r.status,
        marked_by: r.marked_by,
        alert_sent: Boolean(r.alert_sent),
      }));

      const present_days = daily_logs.filter((a) => a.status === 'PRESENT').length;
      const absent_days = daily_logs.filter((a) => a.status === 'ABSENT').length;
      const late_days = daily_logs.filter((a) => a.status === 'LATE').length;
      const total_days = daily_logs.length;
      const attendance_percentage =
        total_days === 0 ? 100 : Math.round(((present_days + late_days * 0.5) / total_days) * 100);

      const recent_alerts = unwrapRows(alertRows, 'notification_logs').map((l) => ({
        log_id: String(l.ROWID),
        school_id: String(l.school_id),
        student_id: String(l.student_id),
        student_name: l.student_name,
        roll_number: l.roll_number,
        channel: l.channel,
        recipient: l.recipient,
        status: l.status,
        provider_ref: l.provider_ref || '',
        message_preview: l.message_preview || '',
        created_at: l.CREATEDTIME || new Date().toISOString(),
      }));

      res.json({
        student: {
          student_id: String(stu.ROWID),
          school_id: String(stu.school_id),
          student_name: stu.student_name,
          roll_number: stu.roll_number,
          phone_number: stu.phone_number,
          parent_email: stu.parent_email,
          parent_phone: stu.parent_phone,
          class_grade: Number(stu.class_grade),
          age: Number(stu.age),
          is_active: Boolean(stu.is_active),
          approval_status: stu.approval_status || 'APPROVED',
          xp: Number(stu.xp || 0),
          streak_days: Number(stu.streak_days || 0),
          badges: safeJsonParse(stu.badges_json, []),
        },
        attendance_percentage,
        total_days,
        present_days,
        absent_days,
        late_days,
        daily_logs,
        recent_alerts,
      });
    })
  );
});

module.exports = app;
