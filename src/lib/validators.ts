import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.number().positive("Amount must be greater than zero"),
  description: z.string().min(1, "Description is required").max(160),
  note: z.string().max(500).optional().nullable(),
  categoryId: z.string().optional().nullable(),
  date: z.string().min(1),
});

export const categorySchema = z.object({
  name: z.string().min(1).max(40),
  type: z.enum(["income", "expense"]),
  color: z.string().min(4).max(9),
  icon: z.string().min(1).max(40).optional(),
});

export const budgetSchema = z.object({
  categoryId: z.string().min(1),
  limit: z.number().positive(),
  alertAt: z.number().min(1).max(100).optional(),
});

export const goalSchema = z.object({
  name: z.string().min(1).max(80),
  targetAmount: z.number().positive(),
  savedAmount: z.number().min(0).optional(),
  targetDate: z.string().optional().nullable(),
  color: z.string().optional(),
  icon: z.string().optional(),
});

export const profileSchema = z.object({
  name: z.string().min(2).max(80),
  currency: z.string().min(1).max(6),
  monthlyIncomeGoal: z.number().min(0).optional().nullable(),
  recurringIncomeAmount: z.number().min(0).optional().nullable(),
  recurringIncomeDay: z.number().int().min(1).max(31).optional().nullable(),
  recurringIncomeDesc: z.string().max(160).optional().nullable(),
  recurringIncomeEnabled: z.boolean().optional(),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});
