import nodemailer from "nodemailer";

// SMTP Configuration from environment variables
const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = parseInt(process.env.SMTP_PORT || "587");
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const SMTP_FROM = process.env.SMTP_FROM || '"MindSpark Platform" <noreply@mindspark.app>';

let transporter: nodemailer.Transporter | null = null;

async function getTransporter() {
  if (transporter) return transporter;

  if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
    console.log("Using production SMTP configuration...");
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465, // true for 465, false for other ports
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });
  } else {
    console.log("Generating Ethereal email test account for MindSpark...");
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  }
  return transporter;
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const resetLink = `${baseUrl}/auth/reset-password?token=${token}`;

  try {
    const t = await getTransporter();

    await t.sendMail({
      from: SMTP_FROM,
      to: email,
      subject: "Reset your MindSpark Password",
      text: `You requested a password reset. Click here to set a new password: ${resetLink}\n\nIf you didn't request this, you can safely ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; text-align: center; background-color: #0f172a; color: #fff; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1);">
          <h2 style="color: #8b5cf6; font-size: 24px; margin-bottom: 8px;">Password Reset</h2>
          <p style="font-size: 15px; color: #94a3b8; line-height: 1.6; margin-bottom: 24px;">
            You requested to reset your password. Click the button below to choose a new one.
          </p>
          <a href="${resetLink}" style="background-color: #8b5cf6; color: #fff; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: bold; font-size: 15px; display: inline-block; margin-bottom: 24px;">
            Reset Password
          </a>
          <p style="font-size: 12px; color: #475569; margin-top: 20px;">
            If you didn't request this, you can safely ignore this email. The link expires when used.
          </p>
        </div>
      `,
    });

    return { success: true };
  } catch (error) {
    console.error("Password reset email failed:", error);
    return { success: false, resetLink };
  }
}

export async function sendVerificationEmail(email: string, token: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const verificationLink = `${baseUrl}/api/auth/verify?token=${token}`;

  try {
    const t = await getTransporter();
    
    const info = await t.sendMail({
      from: SMTP_FROM,
      to: email,
      subject: "Verify your MindSpark Account",
      text: `Welcome to MindSpark! Please verify your account by clicking the following link: ${verificationLink}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; text-align: center; background-color: #0f172a; color: #fff; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1);">
          <h2 style="color: #8b5cf6; font-size: 24px;">Welcome to MindSpark!</h2>
          <p style="font-size: 16px; color: #e2e8f0; line-height: 1.5;">You're just one step away from unlocking pure educational power and entering your dashboard.</p>
          <p style="font-size: 16px; color: #e2e8f0; margin-bottom: 30px;">Please click the button below to verify your email address securely.</p>
          <a href="${verificationLink}" style="background-color: #8b5cf6; color: #fff; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block;">Verify Email Address</a>
        </div>
      `,
    });

    console.log("Email sent ID: %s", info.messageId);
    let previewUrl = null;
    if (info.messageId.includes("ethereal")) {
      previewUrl = nodemailer.getTestMessageUrl(info);
    }
    
    return { success: true, link: previewUrl || verificationLink };
  } catch (error) {
    console.error("Critical: Email delivery failed. Path: /api/auth/verify?token=" + token, error);
    // Return the link anyway so the system can fallback to manual/direct verification
    return { success: false, link: verificationLink };
  }
}
