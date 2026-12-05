import nodemailer from "nodemailer";

const hasSmtp = !!process.env.SMTP_HOST && !!process.env.SMTP_USER;

const transporter = hasSmtp
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    })
  : null;

export async function sendMail(to: string, subject: string, html: string) {
  if (transporter) {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || "FinanceOS <no-reply@financeos.app>",
      to,
      subject,
      html,
    });
    return;
  }
  // No SMTP configured: log to the server console so the flow is still usable in development.
  console.log("\n----- EMAIL (SMTP not configured, printed instead) -----");
  console.log("To:", to);
  console.log("Subject:", subject);
  console.log(html.replace(/<[^>]+>/g, " "));
  console.log("----------------------------------------------------------\n");
}

export function verifyEmailTemplate(link: string, name: string) {
  return `<div style="font-family:sans-serif;max-width:480px;margin:auto">
    <h2 style="color:#1C3A2E">Verify your email</h2>
    <p>Hi ${name}, confirm your email address to activate your FinanceOS account.</p>
    <p><a href="${link}" style="background:#1C3A2E;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;display:inline-block">Verify email</a></p>
    <p style="color:#777;font-size:13px">Or paste this link in your browser: ${link}</p>
  </div>`;
}

export function resetPasswordTemplate(link: string, name: string) {
  return `<div style="font-family:sans-serif;max-width:480px;margin:auto">
    <h2 style="color:#6E2036">Reset your password</h2>
    <p>Hi ${name}, we received a request to reset your FinanceOS password. This link expires in 1 hour.</p>
    <p><a href="${link}" style="background:#6E2036;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;display:inline-block">Reset password</a></p>
    <p style="color:#777;font-size:13px">If you didn't request this, you can ignore this email.</p>
  </div>`;
}
