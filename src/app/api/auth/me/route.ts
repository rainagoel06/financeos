import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null }, { status: 200 });
  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      currency: user.currency,
      theme: user.theme,
      avatarColor: user.avatarColor,
      monthlyIncomeGoal: user.monthlyIncomeGoal,
      recurringIncomeAmount: user.recurringIncomeAmount,
      recurringIncomeDay: user.recurringIncomeDay,
      recurringIncomeDesc: user.recurringIncomeDesc,
      recurringIncomeEnabled: user.recurringIncomeEnabled,
      createdAt: user.createdAt,
    },
  });
}
