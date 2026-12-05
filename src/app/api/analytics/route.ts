import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { startOfMonth, endOfMonth, monthLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const now = new Date();

  // Last 6 months trend
  const months: { label: string; income: number; expense: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = startOfMonth(d);
    const end = endOfMonth(d);
    const txs = await prisma.transaction.findMany({
      where: { userId: user.id, date: { gte: start, lte: end } },
    });
    const income = txs.filter((t) => t.type === "income").reduce((a, t) => a + t.amount, 0);
    const expense = txs.filter((t) => t.type === "expense").reduce((a, t) => a + t.amount, 0);
    months.push({ label: monthLabel(d), income, expense });
  }

  // Current month category breakdown (expenses)
  const start = startOfMonth(now);
  const end = endOfMonth(now);
  const currentTx = await prisma.transaction.findMany({
    where: { userId: user.id, date: { gte: start, lte: end } },
    include: { category: true },
  });

  const byCategory = new Map<string, { name: string; color: string; value: number }>();
  for (const t of currentTx.filter((t) => t.type === "expense")) {
    const key = t.category?.id || "uncategorized";
    const cur = byCategory.get(key) || {
      name: t.category?.name || "Uncategorized",
      color: t.category?.color || "#6B6155",
      value: 0,
    };
    cur.value += t.amount;
    byCategory.set(key, cur);
  }

  const totalIncome = currentTx.filter((t) => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const totalExpense = currentTx.filter((t) => t.type === "expense").reduce((a, t) => a + t.amount, 0);

  // Month-over-Month Comparison (Previous Month vs This Month)
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevStart = startOfMonth(prevMonthDate);
  const prevEnd = endOfMonth(prevMonthDate);

  const prevMonthName = monthLabel(prevMonthDate);
  const currentMonthName = monthLabel(now);

  const prevTx = await prisma.transaction.findMany({
    where: { userId: user.id, date: { gte: prevStart, lte: prevEnd } },
    include: { category: true },
  });

  const prevIncome = prevTx.filter((t) => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const prevExpense = prevTx.filter((t) => t.type === "expense").reduce((a, t) => a + t.amount, 0);
  const prevNet = prevIncome - prevExpense;
  const currentNet = totalIncome - totalExpense;

  const expenseDiff = totalExpense - prevExpense;
  const expenseChangePct = prevExpense > 0 ? (expenseDiff / prevExpense) * 100 : totalExpense > 0 ? 100 : 0;

  const incomeDiff = totalIncome - prevIncome;
  const incomeChangePct = prevIncome > 0 ? (incomeDiff / prevIncome) * 100 : totalIncome > 0 ? 100 : 0;

  const netDiff = currentNet - prevNet;
  const netChangePct = prevNet !== 0 ? (netDiff / Math.abs(prevNet)) * 100 : currentNet !== 0 ? 100 : 0;

  // Category comparison map
  const userCategories = await prisma.category.findMany({
    where: { userId: user.id },
  });

  const categoryMap = new Map<string, { id: string; name: string; color: string; prevAmount: number; currentAmount: number }>();

  for (const cat of userCategories) {
    categoryMap.set(cat.id, {
      id: cat.id,
      name: cat.name,
      color: cat.color || "#6B6155",
      prevAmount: 0,
      currentAmount: 0,
    });
  }

  const getOrAddCat = (id: string | null, name: string | null, color: string | null) => {
    const key = id || "uncategorized";
    if (!categoryMap.has(key)) {
      categoryMap.set(key, {
        id: key,
        name: name || "Uncategorized",
        color: color || "#6B6155",
        prevAmount: 0,
        currentAmount: 0,
      });
    }
    return categoryMap.get(key)!;
  };

  for (const t of prevTx.filter((t) => t.type === "expense")) {
    const item = getOrAddCat(t.category?.id || null, t.category?.name || null, t.category?.color || null);
    item.prevAmount += t.amount;
  }

  for (const t of currentTx.filter((t) => t.type === "expense")) {
    const item = getOrAddCat(t.category?.id || null, t.category?.name || null, t.category?.color || null);
    item.currentAmount += t.amount;
  }

  const categoryComparison = [...categoryMap.values()]
    .filter((c) => c.prevAmount > 0 || c.currentAmount > 0)
    .map((c) => {
      const diff = c.currentAmount - c.prevAmount;
      const pct = c.prevAmount > 0 ? (diff / c.prevAmount) * 100 : c.currentAmount > 0 ? 100 : 0;
      return {
        ...c,
        diff,
        changePercentage: Math.round(pct * 10) / 10,
      };
    })
    .sort((a, b) => b.currentAmount + b.prevAmount - (a.currentAmount + a.prevAmount));

  const allTx = await prisma.transaction.findMany({ where: { userId: user.id } });
  const allTimeBalance =
    allTx.filter((t) => t.type === "income").reduce((a, t) => a + t.amount, 0) -
    allTx.filter((t) => t.type === "expense").reduce((a, t) => a + t.amount, 0);

  const goals = await prisma.goal.findMany({ where: { userId: user.id } });
  const totalSaved = goals.reduce((a, g) => a + g.savedAmount, 0);

  return NextResponse.json({
    months,
    categoryBreakdown: [...byCategory.values()].sort((a, b) => b.value - a.value),
    summary: {
      balance: allTimeBalance,
      monthIncome: totalIncome,
      monthExpense: totalExpense,
      totalSaved,
    },
    monthComparison: {
      prevMonthName,
      currentMonthName,
      summary: {
        prevExpense,
        currentExpense: totalExpense,
        expenseDiff,
        expenseChangePct: Math.round(expenseChangePct * 10) / 10,
        prevIncome,
        currentIncome: totalIncome,
        incomeDiff,
        incomeChangePct: Math.round(incomeChangePct * 10) / 10,
        prevNet,
        currentNet,
        netDiff,
        netChangePct: Math.round(netChangePct * 10) / 10,
      },
      categoryComparison,
    },
  });
}
