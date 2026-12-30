import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const transporter = env.smtp
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      requireTLS: env.smtp.port !== 465,
      auth: { user: env.smtp.user, pass: env.smtp.password },
    })
  : null;

export const sendPasswordResetEmail = async ({ name, email, resetUrl, validMinutes }) => {
  // Development without an email account. In production auth.service.js stops before this.
  if (!transporter) {
    console.log(`Password reset link for ${email} (SMTP is not configured):\n${resetUrl}`);
    return;
  }

  await transporter.sendMail({
    from: env.smtp.from,
    to: email,
    subject: 'Reset your Smart Expense Tracker password',
    text: [
      `Hello ${name},`,
      `Open this link to choose a new password. It works once and expires in ${validMinutes} minutes.`,
      resetUrl,
      'If you did not ask for this, you can ignore this email. Your password stays the same.',
    ].join('\n\n'),
  });
};
