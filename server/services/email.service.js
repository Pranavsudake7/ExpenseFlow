const nodemailer = require('nodemailer');
const { AppError } = require('../middleware/errorHandler');

const buildOtpEmailContent = ({ name, otp }) => {
  const subject = `ExpenseFlow Verification Code: ${otp}`;
  const text = `Hi ${name || 'there'},\n\nYour ExpenseFlow 6-digit verification code is: ${otp}\n\nThis code is valid for 5 minutes.\n\nIf you did not request this code, you can safely ignore this email.`;
  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; padding: 28px; background-color: #FFFDF9; color: #0F172A; border-radius: 16px; border: 1px solid #E2E8F0;">
      <div style="margin-bottom: 20px;">
        <span style="font-size: 20px; font-weight: 800; color: #0F172A;">
          Expense<span style="color: #FF4400;">Flow</span>
        </span>
      </div>
      <h2 style="font-size: 18px; font-weight: 700; margin: 0 0 10px 0; color: #0F172A;">
        Your Verification Code
      </h2>
      <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px 0;">
        Hi ${name || 'there'},<br/>
        Use the 6-digit code below to verify your ExpenseFlow account. This code is valid for 5 minutes.
      </p>
      <div style="background-color: #FFF7ED; border: 1px solid #FDBA74; padding: 16px; border-radius: 12px; text-align: center; margin-bottom: 20px;">
        <span style="font-family: monospace; font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #EA580C;">
          ${otp}
        </span>
      </div>
      <p style="font-size: 12px; color: #64748B; line-height: 1.5; margin: 0;">
        If you did not request this code, you can safely ignore this email.
      </p>
    </div>
  `;

  return { subject, text, html };
};

const sendViaBrevoApi = async ({ to, name, subject, text, html }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL || process.env.SMTP_USER;
  const senderName = process.env.BREVO_SENDER_NAME || 'ExpenseFlow';

  if (!senderEmail) {
    throw new AppError('BREVO_SENDER_EMAIL is required in server/.env when using Brevo.', 503);
  }

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to, name: name || to }],
      subject,
      htmlContent: html,
      textContent: text,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error('[Brevo API Error]', response.status, data);
    throw new AppError(
      data.message || `Brevo email delivery failed (${response.status})`,
      response.status >= 400 && response.status < 500 ? response.status : 502
    );
  }

  console.log(`[Brevo] OTP sent to ${to} | messageId: ${data.messageId}`);
  return data;
};

const createSmtpTransporter = () => {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    throw new AppError(
      'Email OTP service is not configured. Add BREVO_API_KEY (recommended) or SMTP_USER/SMTP_PASS in server/.env.',
      503
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
};

const sendOtpEmail = async ({ to, name, otp }) => {
  const { subject, text, html } = buildOtpEmailContent({ name, otp });

  // Prefer Brevo Transactional Email API when BREVO_API_KEY is configured
  if (process.env.BREVO_API_KEY && process.env.BREVO_API_KEY.trim()) {
    return sendViaBrevoApi({ to, name, subject, text, html });
  }

  const transporter = createSmtpTransporter();
  const from = process.env.EMAIL_FROM || `ExpenseFlow <${process.env.SMTP_USER}>`;

  const info = await transporter.sendMail({
    from,
    to,
    replyTo: process.env.SMTP_USER,
    subject,
    text,
    html,
  });

  console.log(
    `[Email] OTP sent to ${to} | accepted: ${JSON.stringify(info.accepted)} | rejected: ${JSON.stringify(info.rejected)} | response: ${info.response} | msgId: ${info.messageId}`
  );
  return info;
};

module.exports = {
  sendOtpEmail,
};
