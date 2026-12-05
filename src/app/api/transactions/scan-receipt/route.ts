import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { analyzeReceiptWithGroqVision } from "@/lib/groq-vision";
import { parseReceiptText } from "@/lib/receipt-parser";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json().catch(() => ({}));
    const { dataUrl, fileName, imageText } = body;

    const categories = await prisma.category.findMany({ where: { userId: user.id } });

    // Step 1: Call Groq Vision API server-side
    let groqRes = null;
    if (dataUrl) {
      groqRes = await analyzeReceiptWithGroqVision(dataUrl, fileName || "Receipt");
    }

    let finalType: "income" | "expense" = "expense";
    let finalAmount: number | null = null;
    let finalDescription = "";
    let finalDate = new Date().toISOString().slice(0, 10);
    let targetCategoryName = "Other";
    let isReadable = true;
    let requiresConfirmation = false;
    let warningMessage: string | null = null;
    let subtotal: number | null = null;
    let tax: number | null = null;
    let currency = user.currency || "USD";
    let source: "groq_vision" | "parser_fallback" = "parser_fallback";

    if (groqRes) {
      source = "groq_vision";
      finalType = groqRes.type;
      finalAmount = groqRes.amount;
      finalDescription = groqRes.merchant || "Store Purchase Receipt";
      if (groqRes.date) finalDate = groqRes.date;
      if (groqRes.category) targetCategoryName = groqRes.category;
      isReadable = groqRes.isReadable;
      requiresConfirmation = groqRes.ambiguousTotal || groqRes.amount === null;
      warningMessage = groqRes.warningMessage;
      subtotal = groqRes.subtotal;
      tax = groqRes.tax;
      if (groqRes.currency) currency = groqRes.currency;
    } else {
      // Step 2: Local parsing backup fallback
      const textToParse = imageText || fileName || "Store Receipt Purchase";
      const parsed = parseReceiptText(textToParse);
      finalType = parsed.type;
      finalAmount = parsed.amount > 0 ? parsed.amount : null;
      finalDescription = parsed.description;
      finalDate = parsed.date;
      targetCategoryName = parsed.suggestedCategoryName;
      if (parsed.amount === 0 || !parsed.amount) {
        requiresConfirmation = true;
        warningMessage = "Could not extract final total automatically. Please enter total amount manually.";
      }
    }

    // Step 3: Match target category against user's categories in DB
    const targetNameLower = targetCategoryName.toLowerCase();
    const fullTextLower = `${fileName || ""} ${finalDescription}`.toLowerCase();

    const matchedCategory =
      categories.find((c) => c.type === finalType && c.name.toLowerCase() === targetNameLower) ||
      categories.find((c) => c.type === finalType && (c.name.toLowerCase().includes(targetNameLower) || targetNameLower.includes(c.name.toLowerCase()))) ||
      categories.find((c) => c.type === finalType && fullTextLower.includes(c.name.toLowerCase())) ||
      categories.find((c) => c.type === finalType && c.name.toLowerCase() === "other") ||
      categories.find((c) => c.type === finalType);

    // Strict Rule: Never invent an amount or default missing amount silently.
    if (finalAmount === null || isNaN(finalAmount) || finalAmount <= 0) {
      finalAmount = null;
      requiresConfirmation = true;
      if (!warningMessage) {
        warningMessage = "Total payable amount was unreadable or missing. Please verify and confirm the amount manually.";
      }
    }

    return NextResponse.json({
      parsed: {
        type: finalType,
        amount: finalAmount,
        description: finalDescription,
        date: finalDate,
        categoryId: matchedCategory?.id || null,
        categoryName: matchedCategory?.name || targetCategoryName,
        currency,
        isReadable,
        requiresConfirmation,
        warningMessage,
        subtotal,
        tax,
        source,
      },
    });
  } catch (err) {
    console.error("Scan receipt API error:", err);
    return NextResponse.json({ error: "Failed to process receipt image" }, { status: 500 });
  }
}
