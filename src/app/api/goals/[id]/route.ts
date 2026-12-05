import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(1).max(80).optional(),
  targetAmount: z.number().positive().optional(),
  savedAmount: z.number().min(0).optional(),
  contribute: z.number().optional(), // positive or negative delta
  targetDate: z.string().nullable().optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
});

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const existing = await prisma.goal.findFirst({ where: { id: params.id, userId: user.id } });
  if (!existing) return NextResponse.json({ error: "Goal not found" }, { status: 404 });

  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });

  const { contribute, targetDate, ...rest } = parsed.data;
  let savedAmount = rest.savedAmount ?? existing.savedAmount;
  if (typeof contribute === "number") {
    savedAmount = Math.max(0, existing.savedAmount + contribute);
  }

  const goal = await prisma.goal.update({
    where: { id: params.id },
    data: {
      ...rest,
      savedAmount,
      targetDate: targetDate === undefined ? undefined : targetDate ? new Date(targetDate) : null,
    },
  });

  if (existing.savedAmount < existing.targetAmount && goal.savedAmount >= goal.targetAmount) {
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: "goal",
        title: "Goal reached",
        message: `You've hit your ${goal.name} savings goal of ${goal.targetAmount.toFixed(0)}. Nice work.`,
      },
    });
  }

  return NextResponse.json({ goal });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const existing = await prisma.goal.findFirst({ where: { id: params.id, userId: user.id } });
  if (!existing) return NextResponse.json({ error: "Goal not found" }, { status: 404 });

  await prisma.goal.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
