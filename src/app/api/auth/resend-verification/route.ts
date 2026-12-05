import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { sendMail, verifyEmailTemplate } from "@/lib/mailer";
import { randomToken } from "@/lib/utils";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.emailVerified) return NextResponse.json({ error: "Email is already verified" }, { status: 400 });

  const token = randomToken();
  await prisma.verificationToken.create({
    data: {
      userId: user.id,
      token,
      type: "verify_email",
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    },
  });
  const link = `${process.env.APP_URL || "http://localhost:3000"}/verify-email?token=${token}`;
  await sendMail(user.email, "Verify your FinanceOS email", verifyEmailTemplate(link, user.name));

  return NextResponse.json({ ok: true, devVerifyLink: process.env.SMTP_HOST ? undefined : link });
}
