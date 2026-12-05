const nodemailer = require("nodemailer");

let cachedTransporter = null;

async function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    cachedTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    return cachedTransporter;
  }

  const testAccount = await nodemailer.createTestAccount();
  console.log("ℹ️  SMTP .env kosong -> memakai akun test Ethereal untuk email.");
  cachedTransporter = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false,
    auth: { user: testAccount.user, pass: testAccount.pass },
  });
  return cachedTransporter;
}

async function sendVerificationEmail({ to, fullname, token }) {
  const transporter = await getTransporter();
  const baseUrl = process.env.APP_BASE_URL || "http://localhost:3000";
  const verifyUrl = `${baseUrl}/api/verify-email?token=${token}`;

  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || '"Edu Course" <no-reply@educourse.id>',
    to,
    subject: "Verifikasi Email - Edu Course",
    text: `Halo ${fullname}, verifikasi email kamu dengan membuka: ${verifyUrl}`,
    html: `
      <div style="font-family:sans-serif;max-width:480px">
        <h2 style="color:#1A2B6B">Selamat datang di Edu Course, ${fullname}!</h2>
        <p>Klik tombol di bawah untuk memverifikasi email kamu:</p>
        <p><a href="${verifyUrl}"
           style="background:#E8603C;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none">
           Verifikasi Email</a></p>
        <p>Atau buka link ini: <a href="${verifyUrl}">${verifyUrl}</a></p>
        <p style="color:#888;font-size:12px">Token: ${token}</p>
      </div>`,
  });

  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) console.log("📧 Preview email (Ethereal):", previewUrl);

  return { messageId: info.messageId, previewUrl: previewUrl || null, verifyUrl };
}

module.exports = { sendVerificationEmail };
