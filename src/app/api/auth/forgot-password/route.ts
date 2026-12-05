import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/validators";
import { sendMail, resetPasswordTemplate } from "@/lib/mailer";
import { randomToken } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });

  // Always respond with success to avoid leaking whether an email is registered.
  if (!user) {
    return NextResponse.json({ ok: true });
  }

  const token = randomToken();
  await prisma.verificationToken.create({
    data: {
      userId: user.id,
      token,
      type: "reset_password",
      expiresAt: new Date(Date.now() + 1000 * 60 * 60),
    },
  });
  const link = `${process.env.APP_URL || "http://localhost:3000"}/reset-password?token=${token}`;
  await sendMail(user.email, "Reset your FinanceOS password", resetPasswordTemplate(link, user.name));

  return NextResponse.json({ ok: true, devResetLink: process.env.SMTP_HOST ? undefined : link });
}
