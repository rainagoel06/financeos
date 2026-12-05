import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { signupSchema } from "@/lib/validators";
import { sendMail, verifyEmailTemplate } from "@/lib/mailer";
import { randomToken } from "@/lib/utils";
import { DEFAULT_CATEGORIES } from "@/lib/defaults";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: { name, email: email.toLowerCase(), passwordHash },
    });

    await prisma.category.createMany({
      data: DEFAULT_CATEGORIES.map((c) => ({ ...c, userId: user.id })),
    });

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

    await setSessionCookie(user.id);

    return NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, emailVerified: user.emailVerified },
      devVerifyLink: process.env.SMTP_HOST ? undefined : link,
    });
  } catch (err: any) {
    console.error("Signup API error:", err);
    return NextResponse.json({ error: err.message || "Failed to create account" }, { status: 500 });
  }
}
