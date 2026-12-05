import { prisma } from "./prisma";
import { formatCurrency } from "./utils";

/**
 * Checks if the user has a recurring income amount or monthly income goal set
 * and automatically logs it as a Transaction for the current month if not yet logged.
 */
export async function processRecurringIncome(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        currency: true,
        monthlyIncomeGoal: true,
        recurringIncomeAmount: true,
        recurringIncomeDay: true,
        recurringIncomeDesc: true,
        recurringIncomeEnabled: true,
        lastIncomeGeneratedMonth: true,
      },
    });

    if (!user) return;

    // Use recurringIncomeAmount if available, or fall back to monthlyIncomeGoal
    const incomeAmount = user.recurringIncomeAmount ?? user.monthlyIncomeGoal;

    if (!incomeAmount || incomeAmount <= 0) {
      return;
    }

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-indexed (0 = Jan)
    const currentDay = now.getDate(); // 1 to 31
    const currentMonthStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`;

    const payday = user.recurringIncomeDay || 1;

    // Check if current day is at or past the designated payday for the month
    if (currentDay >= payday) {
      const startOfMonth = new Date(currentYear, currentMonth, 1);
      const endOfMonth = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59, 999);
      const incomeDesc = user.recurringIncomeDesc || "Monthly Salary";

      // Look for existing auto-generated income transaction in the CURRENT month only
      const existing = await prisma.transaction.findFirst({
        where: {
          userId,
          type: "income",
          date: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
          OR: [
            { description: incomeDesc },
            { note: { contains: "Auto-generated" } },
          ],
        },
      });

      if (existing) {
        // If income setting was updated in settings for current month, update current month's transaction amount
        if (existing.amount !== incomeAmount) {
          await prisma.transaction.update({
            where: { id: existing.id },
            data: {
              amount: incomeAmount,
              description: incomeDesc,
              note: `Auto-generated monthly recurring income for ${now.toLocaleString("default", { month: "long" })} ${currentYear} (Updated)`,
            },
          });
        }
      } else {
        const maxDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const targetDay = Math.min(payday, maxDaysInMonth);
        const transactionDate = new Date(currentYear, currentMonth, targetDay, 12, 0, 0);

        // Find or create an "Income" / "Salary" category for the user
        let category = await prisma.category.findFirst({
          where: { userId, type: "income" },
        });

        if (!category) {
          category = await prisma.category.create({
            data: {
              userId,
              name: "Salary",
              type: "income",
              color: "#1C3A2E",
              icon: "briefcase",
            },
          });
        }

        const formattedAmount = formatCurrency(incomeAmount, user.currency || "USD");
        const monthName = now.toLocaleString("default", { month: "long" });

        await prisma.transaction.create({
          data: {
            userId,
            categoryId: category?.id,
            type: "income",
            amount: incomeAmount,
            description: incomeDesc,
            note: `Auto-generated monthly recurring income for ${monthName} ${currentYear}`,
            date: transactionDate,
          },
        });

        await prisma.notification.create({
          data: {
            userId,
            title: "Monthly Income Added",
            message: `Your recurring monthly income of ${formattedAmount} has been automatically added to your transactions for ${monthName} ${currentYear}.`,
            type: "system",
          },
        });
      }

      // Ensure user record is updated with active settings & month marker
      await prisma.user.update({
        where: { id: userId },
        data: {
          recurringIncomeAmount: incomeAmount,
          recurringIncomeEnabled: true,
          lastIncomeGeneratedMonth: currentMonthStr,
        },
      });
    }
  } catch (err) {
    console.error("Error processing recurring income:", err);
  }
}
