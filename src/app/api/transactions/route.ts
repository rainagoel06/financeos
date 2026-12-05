import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { transactionSchema } from "@/lib/validators";
import { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type"); // income | expense | all
  const categoryId = searchParams.get("categoryId");
  const search = searchParams.get("search");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const page = Number(searchParams.get("page") || "1");
  const pageSize = Number(searchParams.get("pageSize") || "20");

  const where: Prisma.TransactionWhereInput = { userId: user.id };
  if (type && type !== "all") where.type = type;
  if (categoryId && categoryId !== "all") where.categoryId = categoryId;
  if (search) where.description = { contains: search };
  if (from || to) {
    where.date = {};
    if (from) (where.date as Prisma.DateTimeFilter).gte = new Date(from);
    if (to) (where.date as Prisma.DateTimeFilter).lte = new Date(to);
  }

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: { category: true },
      orderBy: [{ createdAt: "desc" }, { date: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.transaction.count({ where }),
  ]);

  return NextResponse.json({ transactions, total, page, pageSize, totalPages: Math.ceil(total / pageSize) });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = transactionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { categoryId, ...rest } = parsed.data;

  if (categoryId) {
    const category = await prisma.category.findFirst({ where: { id: categoryId, userId: user.id } });
    if (!category) return NextResponse.json({ error: "Invalid category" }, { status: 400 });
  }

  const transaction = await prisma.transaction.create({
    data: {
      ...rest,
      note: rest.note || null,
      date: new Date(rest.date),
      categoryId: categoryId || null,
      userId: user.id,
    },
    include: { category: true },
  });

  await maybeCreateBudgetAlert(user.id, categoryId || null);

  return NextResponse.json({ transaction }, { status: 201 });
}

async function maybeCreateBudgetAlert(userId: string, categoryId: string | null) {
  if (!categoryId) return;
  const budget = await prisma.budget.findFirst({ where: { userId, categoryId }, include: { category: true } });
  if (!budget) return;

  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  const spent = await prisma.transaction.aggregate({
    where: { userId, categoryId, type: "expense", date: { gte: start, lte: end } },
    _sum: { amount: true },
  });
  const total = spent._sum.amount || 0;
  const pct = (total / budget.limit) * 100;

  if (pct >= budget.alertAt) {
    const already = await prisma.notification.findFirst({
      where: {
        userId,
        type: "budget_alert",
        message: { contains: budget.category.name },
        createdAt: { gte: start },
      },
    });
    if (!already) {
      await prisma.notification.create({
        data: {
          userId,
          type: "budget_alert",
          title: pct >= 100 ? "Budget exceeded" : "Budget alert",
          message: `You've used ${pct.toFixed(0)}% of your ${budget.category.name} budget this month.`,
        },
      });
    }
  }
}
