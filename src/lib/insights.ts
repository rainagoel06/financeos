import { prisma } from "./prisma";
import { startOfMonth, endOfMonth } from "./utils";

export type Insight = {
  id: string;
  title: string;
  body: string;
  tone: "positive" | "warning" | "neutral";
};

// Rule-based financial analysis engine. It looks at the user's real transaction,
// budget and goal data and produces plain-language observations and suggestions —
// no external API calls or invented numbers, everything is derived from the DB.
export async function generateInsights(userId: string): Promise<Insight[]> {
  const now = new Date();
  const thisStart = startOfMonth(now);
  const thisEnd = endOfMonth(now);
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastStart = startOfMonth(lastMonthDate);
  const lastEnd = endOfMonth(lastMonthDate);

  const [thisMonthTx, lastMonthTx, categories, budgets, goals] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId, date: { gte: thisStart, lte: thisEnd } },
      include: { category: true },
    }),
    prisma.transaction.findMany({
      where: { userId, date: { gte: lastStart, lte: lastEnd } },
      include: { category: true },
    }),
    prisma.category.findMany({ where: { userId } }),
    prisma.budget.findMany({ where: { userId }, include: { category: true } }),
    prisma.goal.findMany({ where: { userId } }),
  ]);

  const insights: Insight[] = [];
  const sum = (txs: typeof thisMonthTx, type: string) =>
    txs.filter((t) => t.type === type).reduce((a, t) => a + t.amount, 0);

  const thisIncome = sum(thisMonthTx, "income");
  const thisExpense = sum(thisMonthTx, "expense");
  const lastIncome = sum(lastMonthTx, "income");
  const lastExpense = sum(lastMonthTx, "expense");

  // Spending trend vs last month
  if (lastExpense > 0) {
    const change = ((thisExpense - lastExpense) / lastExpense) * 100;
    if (Math.abs(change) >= 5) {
      insights.push({
        id: "trend-spending",
        title: change > 0 ? "Spending is trending up" : "Spending is trending down",
        body: `You've spent ${Math.abs(change).toFixed(0)}% ${change > 0 ? "more" : "less"} this month so far compared to last month (${lastExpense.toFixed(0)} → ${thisExpense.toFixed(0)}).`,
        tone: change > 0 ? "warning" : "positive",
      });
    }
  }

  // Savings rate
  if (thisIncome > 0) {
    const rate = ((thisIncome - thisExpense) / thisIncome) * 100;
    insights.push({
      id: "savings-rate",
      title: rate >= 20 ? "Healthy savings rate" : rate >= 0 ? "Savings rate is thin" : "Spending more than you earn",
      body:
        rate >= 0
          ? `You're saving about ${rate.toFixed(0)}% of income this month. ${rate >= 20 ? "That's a strong buffer — consider directing some of it toward a goal." : "Aim for at least 20% if your budget allows."}`
          : `Expenses have exceeded income by ${Math.abs(thisIncome - thisExpense).toFixed(0)} this month. Review your top categories below to find room to cut back.`,
      tone: rate >= 20 ? "positive" : rate >= 0 ? "neutral" : "warning",
    });
  }

  // Top category this month
  const byCategory = new Map<string, { name: string; total: number }>();
  for (const t of thisMonthTx.filter((t) => t.type === "expense")) {
    const key = t.category?.id || "uncategorized";
    const name = t.category?.name || "Uncategorized";
    const cur = byCategory.get(key) || { name, total: 0 };
    cur.total += t.amount;
    byCategory.set(key, cur);
  }
  const topCategory = [...byCategory.values()].sort((a, b) => b.total - a.total)[0];
  if (topCategory && thisExpense > 0) {
    const share = (topCategory.total / thisExpense) * 100;
    insights.push({
      id: "top-category",
      title: `${topCategory.name} is your biggest expense`,
      body: `${topCategory.name} makes up ${share.toFixed(0)}% of this month's spending (${topCategory.total.toFixed(0)} total). ${share > 40 ? "That's a large concentration in one category — a small cut here goes a long way." : "That's a reasonably balanced share of your budget."}`,
      tone: share > 40 ? "warning" : "neutral",
    });
  }

  // Budget alerts
  for (const b of budgets) {
    const spent = thisMonthTx
      .filter((t) => t.type === "expense" && t.categoryId === b.categoryId)
      .reduce((a, t) => a + t.amount, 0);
    const pct = (spent / b.limit) * 100;
    if (pct >= b.alertAt) {
      insights.push({
        id: `budget-${b.id}`,
        title: pct >= 100 ? `${b.category.name} budget exceeded` : `${b.category.name} budget nearly reached`,
        body: `You've used ${pct.toFixed(0)}% of your ${b.category.name} budget (${spent.toFixed(0)} of ${b.limit.toFixed(0)}) this month.`,
        tone: pct >= 100 ? "warning" : "neutral",
      });
    }
  }

  // Goal progress
  for (const g of goals) {
    const pct = (g.savedAmount / g.targetAmount) * 100;
    if (pct >= 100) {
      insights.push({
        id: `goal-${g.id}`,
        title: `${g.name} goal reached`,
        body: `Congratulations — you've reached your ${g.name} goal of ${g.targetAmount.toFixed(0)}.`,
        tone: "positive",
      });
    } else if (g.targetDate) {
      const daysLeft = Math.ceil((new Date(g.targetDate).getTime() - now.getTime()) / 86400000);
      if (daysLeft > 0 && daysLeft <= 60) {
        const remaining = g.targetAmount - g.savedAmount;
        insights.push({
          id: `goal-deadline-${g.id}`,
          title: `${g.name} deadline approaching`,
          body: `${daysLeft} day${daysLeft === 1 ? "" : "s"} left to save ${remaining.toFixed(0)} more toward ${g.name} (currently ${pct.toFixed(0)}% funded).`,
          tone: daysLeft <= 14 ? "warning" : "neutral",
        });
      }
    }
  }

  if (categories.length === 0) {
    insights.push({
      id: "setup-categories",
      title: "Set up categories to unlock deeper insights",
      body: "Add a few income and expense categories, then tag your transactions — insights get sharper the more organized your data is.",
      tone: "neutral",
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: "no-data",
      title: "Add transactions to see insights",
      body: "Once you log some income and expenses, FinanceOS will analyze your habits and surface personalized observations here.",
      tone: "neutral",
    });
  }

  return insights;
}
