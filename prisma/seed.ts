import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_CATEGORIES } from "../src/lib/defaults";

const prisma = new PrismaClient();

async function main() {
  const email = "demo@financeos.app";
  const password = "password123";

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("Demo user already exists:", email);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name: "Jordan Avery",
      email,
      passwordHash,
      emailVerified: true,
      currency: "USD",
      monthlyIncomeGoal: 6000,
    },
  });

  await prisma.category.createMany({
    data: DEFAULT_CATEGORIES.map((c) => ({ ...c, userId: user.id })),
  });
  const categories = await prisma.category.findMany({ where: { userId: user.id } });
  const byName = (name: string) => categories.find((c) => c.name === name)!;

  const now = new Date();
  const txs: { type: string; amount: number; description: string; categoryName: string; monthsAgo: number; day: number }[] = [];

  for (let m = 0; m < 4; m++) {
    txs.push({ type: "income", amount: 5200, description: "Monthly salary", categoryName: "Salary", monthsAgo: m, day: 1 });
    if (m % 2 === 0) txs.push({ type: "income", amount: 650, description: "Freelance project", categoryName: "Freelance", monthsAgo: m, day: 12 });
    txs.push({ type: "expense", amount: 1800, description: "Rent", categoryName: "Housing", monthsAgo: m, day: 1 });
    txs.push({ type: "expense", amount: 420 + m * 15, description: "Grocery run", categoryName: "Groceries", monthsAgo: m, day: 4 });
    txs.push({ type: "expense", amount: 180, description: "Gas & rideshare", categoryName: "Transport", monthsAgo: m, day: 8 });
    txs.push({ type: "expense", amount: 95, description: "Dinner out", categoryName: "Dining Out", monthsAgo: m, day: 15 });
    txs.push({ type: "expense", amount: 210, description: "Electric & water", categoryName: "Utilities", monthsAgo: m, day: 6 });
    txs.push({ type: "expense", amount: 60, description: "Streaming subscriptions", categoryName: "Entertainment", monthsAgo: m, day: 10 });
    txs.push({ type: "expense", amount: 130, description: "Pharmacy", categoryName: "Health", monthsAgo: m, day: 20 });
    if (m === 0) txs.push({ type: "expense", amount: 260, description: "New jacket", categoryName: "Shopping", monthsAgo: m, day: 22 });
  }

  for (const t of txs) {
    const date = new Date(now.getFullYear(), now.getMonth() - t.monthsAgo, t.day);
    await prisma.transaction.create({
      data: {
        userId: user.id,
        type: t.type,
        amount: t.amount,
        description: t.description,
        date,
        categoryId: byName(t.categoryName).id,
      },
    });
  }

  await prisma.budget.createMany({
    data: [
      { userId: user.id, categoryId: byName("Groceries").id, limit: 500, alertAt: 80 },
      { userId: user.id, categoryId: byName("Dining Out").id, limit: 150, alertAt: 75 },
      { userId: user.id, categoryId: byName("Entertainment").id, limit: 80, alertAt: 80 },
      { userId: user.id, categoryId: byName("Shopping").id, limit: 200, alertAt: 80 },
    ],
  });

  await prisma.goal.createMany({
    data: [
      { userId: user.id, name: "Emergency fund", targetAmount: 10000, savedAmount: 6200, color: "#1C3A2E", targetDate: new Date(now.getFullYear(), now.getMonth() + 8, 1) },
      { userId: user.id, name: "Japan trip", targetAmount: 3500, savedAmount: 1400, color: "#6E2036", targetDate: new Date(now.getFullYear(), now.getMonth() + 5, 1) },
      { userId: user.id, name: "New laptop", targetAmount: 2000, savedAmount: 2000, color: "#8C2C48" },
    ],
  });

  await prisma.notification.createMany({
    data: [
      { userId: user.id, type: "goal", title: "Goal reached", message: "You've hit your New laptop savings goal of 2000." },
      { userId: user.id, type: "budget_alert", title: "Budget alert", message: "You've used 84% of your Dining Out budget this month." },
      { userId: user.id, type: "system", title: "Welcome to FinanceOS", message: "This is a demo account preloaded with sample data." },
    ],
  });

  console.log("Seeded demo account:");
  console.log("  email:", email);
  console.log("  password:", password);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
