import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { profileSchema } from "@/lib/validators";
import { processRecurringIncome } from "@/lib/recurring-income";
import { z } from "zod";

const settingsSchema = profileSchema.extend({
  theme: z.enum(["light", "dark"]).optional(),
  avatarColor: z.string().optional(),
});

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: parsed.data,
  });

  await processRecurringIncome(user.id);

  return NextResponse.json({
    user: {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      currency: updated.currency,
      theme: updated.theme,
      avatarColor: updated.avatarColor,
      monthlyIncomeGoal: updated.monthlyIncomeGoal,
      recurringIncomeAmount: updated.recurringIncomeAmount,
      recurringIncomeDay: updated.recurringIncomeDay,
      recurringIncomeDesc: updated.recurringIncomeDesc,
      recurringIncomeEnabled: updated.recurringIncomeEnabled,
      emailVerified: updated.emailVerified,
    },
  });
}

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.user.delete({ where: { id: user.id } });
  return NextResponse.json({ ok: true });
}
