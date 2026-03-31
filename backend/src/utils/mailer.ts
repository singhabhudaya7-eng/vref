import nodemailer from 'nodemailer';
import { logger } from './logger';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

interface MailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendMail(options: MailOptions): Promise<void> {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'VREF Platform <noreply@vref.in>',
      ...options,
    });
    logger.info('Email sent', { to: options.to, subject: options.subject });
  } catch (err) {
    logger.error('Email failed', { to: options.to, error: err });
    throw err;
  }
}

export function verifyEmailTemplate(name: string, link: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Inter, Arial, sans-serif; background: #F8F7F2; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
        .header { background: linear-gradient(135deg, #2D5016 0%, #1B2A4A 100%); padding: 40px; text-align: center; }
        .header h1 { color: white; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: 2px; }
        .header p { color: #C8860A; margin: 8px 0 0; font-size: 14px; letter-spacing: 1px; }
        .body { padding: 40px; }
        .body p { color: #374151; line-height: 1.6; }
        .btn { display: inline-block; background: #2D5016; color: white !important; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 24px 0; }
        .footer { background: #F8F7F2; padding: 24px 40px; text-align: center; color: #6B7280; font-size: 12px; }
        .ribbon { height: 4px; background: linear-gradient(90deg, #2D5016, #C8860A, #1B2A4A); }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="ribbon"></div>
        <div class="header">
          <h1>VREF</h1>
          <p>Veterans Re-employment & Empowerment Foundation</p>
        </div>
        <div class="body">
          <p>Dear ${name},</p>
          <p>Thank you for registering with VREF — India's dedicated platform for veterans of the Armed Forces, Paramilitary, and Central Police Organisations.</p>
          <p>Please verify your email address to complete your registration:</p>
          <a href="${link}" class="btn">Verify Email Address</a>
          <p>This link will expire in 24 hours. If you did not create an account, please ignore this email.</p>
          <p>Jai Hind 🇮🇳</p>
          <p><strong>Team VREF</strong></p>
        </div>
        <div class="footer">
          <p>VREF — Veterans Re-employment & Empowerment Foundation</p>
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function passwordResetTemplate(name: string, link: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Inter, Arial, sans-serif; background: #F8F7F2; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; }
        .header { background: linear-gradient(135deg, #2D5016 0%, #1B2A4A 100%); padding: 40px; text-align: center; }
        .header h1 { color: white; margin: 0; font-size: 28px; font-weight: 700; }
        .body { padding: 40px; }
        .body p { color: #374151; line-height: 1.6; }
        .btn { display: inline-block; background: #C8860A; color: white !important; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 24px 0; }
        .footer { background: #F8F7F2; padding: 24px 40px; text-align: center; color: #6B7280; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header"><h1>VREF Password Reset</h1></div>
        <div class="body">
          <p>Dear ${name},</p>
          <p>We received a request to reset your VREF account password. Click below to set a new password:</p>
          <a href="${link}" class="btn">Reset Password</a>
          <p>This link expires in 1 hour. If you did not request this, please ignore this email and your password will remain unchanged.</p>
        </div>
        <div class="footer"><p>VREF — Veterans Re-employment & Empowerment Foundation</p></div>
      </div>
    </body>
    </html>
  `;
}
