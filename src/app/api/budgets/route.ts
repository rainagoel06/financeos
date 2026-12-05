import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { budgetSchema } from "@/lib/validators";
import { startOfMonth, endOfMonth } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const start = startOfMonth();
  const end = endOfMonth();

  const budgets = await prisma.budget.findMany({
    where: { userId: user.id },
    include: { category: true },
    orderBy: { createdAt: "asc" },
  });

  const withSpend = await Promise.all(
    budgets.map(async (b) => {
      const agg = await prisma.transaction.aggregate({
        where: { userId: user.id, categoryId: b.categoryId, type: "expense", date: { gte: start, lte: end } },
        _sum: { amount: true },
      });
      const spent = agg._sum.amount || 0;
      return { ...b, spent, percent: Math.min(100, (spent / b.limit) * 100) };
    })
  );

  return NextResponse.json({ budgets: withSpend });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = budgetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const category = await prisma.category.findFirst({
    where: { id: parsed.data.categoryId, userId: user.id, type: "expense" },
  });
  if (!category) return NextResponse.json({ error: "Choose a valid expense category" }, { status: 400 });

  const existing = await prisma.budget.findUnique({
    where: { userId_categoryId: { userId: user.id, categoryId: parsed.data.categoryId } },
  });
  if (existing) {
    return NextResponse.json({ error: "A budget for this category already exists" }, { status: 409 });
  }

  const budget = await prisma.budget.create({
    data: {
      userId: user.id,
      categoryId: parsed.data.categoryId,
      limit: parsed.data.limit,
      alertAt: parsed.data.alertAt ?? 80,
    },
    include: { category: true },
  });

  return NextResponse.json({ budget }, { status: 201 });
}
