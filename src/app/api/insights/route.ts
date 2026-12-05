import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { generateInsights } from "@/lib/insights";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const insights = await generateInsights(user.id);
  return NextResponse.json({ insights });
}
