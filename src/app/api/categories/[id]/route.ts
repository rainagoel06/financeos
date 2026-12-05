import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const category = await prisma.category.findFirst({ where: { id: params.id, userId: user.id } });
  if (!category) return NextResponse.json({ error: "Category not found" }, { status: 404 });

  await prisma.category.delete({ where: { id: category.id } });
  return NextResponse.json({ ok: true });
}
