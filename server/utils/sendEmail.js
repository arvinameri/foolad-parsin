// مسیر فایل: server/utils/sendEmail.js
const nodemailer = require("nodemailer");

const sendEmail = async (options) => {
  // 1. ساخت Transporter
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false, // true برای پورت 465
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD,
    },
    tls: {
      rejectUnauthorized: false, // برای محیط توسعه
    },
  });

  // 2. تنظیمات پیام
  const message = {
    from: `"${process.env.FROM_NAME || "Foolad Parsin"}" <${process.env.FROM_EMAIL || process.env.SMTP_EMAIL}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || undefined,
  };

  // 3. ارسال
  const info = await transporter.sendMail(message);
  console.log("📧 Email sent successfully: %s", info.messageId);

  return info;
};

module.exports = sendEmail;
