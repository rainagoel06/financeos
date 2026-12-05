/**
 * Groq Vision API Integration for Receipt & Invoice Processing.
 * Uses Groq's high-speed vision models to extract structured financial data from uploaded image files.
 */

export type GroqVisionResult = {
  merchant: string | null;
  amount: number | null; // Final payable grand total
  subtotal: number | null;
  tax: number | null;
  currency: string | null;
  date: string | null; // YYYY-MM-DD
  category: string | null; // e.g. Groceries, Shopping, Transport, Dining Out, Housing, Utilities, Entertainment, Health, Salary, Freelance, Investments, Other
  type: "income" | "expense";
  isReadable: boolean;
  ambiguousTotal: boolean;
  warningMessage: string | null;
  itemsSummary: string | null;
};

export async function analyzeReceiptWithGroqVision(
  dataUrl: string,
  fileName: string
): Promise<GroqVisionResult | null> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.warn("GROQ_API_KEY is missing in environment variables.");
    return null;
  }

  // Ensure data URL is formatted properly for image_url parameter
  let formattedDataUrl = dataUrl;
  if (!dataUrl.startsWith("data:image/")) {
    formattedDataUrl = `data:image/png;base64,${dataUrl}`;
  }

  const promptText = `
You are an expert AI financial scanner and document OCR parser.
Analyze this uploaded receipt / bill / invoice image and extract structured transaction details.

Instructions:
1. Identify the Merchant / Business / Service Name.
2. Find the FINAL PAYABLE GRAND TOTAL AMOUNT.
   - Distinguish the final total from subtotal, tax, discounts, tip, item prices, or change given.
   - Do NOT invent or estimate an amount if it is missing, blurry, or cut off.
   - If the total amount is unclear, missing, or ambiguous, return null for amount and set ambiguousTotal to true.
3. Detect Currency (e.g. INR, USD, EUR, GBP).
4. Detect Transaction Date in YYYY-MM-DD format.
5. Classify Category into one of: Groceries, Shopping, Transport, Dining Out, Housing, Utilities, Entertainment, Health, Salary, Freelance, Investments, Other.
6. Determine Type ("expense" or "income").
7. Indicate whether the receipt image is readable (isReadable).
8. If total is ambiguous or unreadable, provide a warningMessage explaining why.

Return ONLY a JSON object matching this schema:
{
  "merchant": string | null,
  "amount": number | null,
  "subtotal": number | null,
  "tax": number | null,
  "currency": string | null,
  "date": string | null,
  "category": string | null,
  "type": "expense" | "income",
  "is_readable": boolean,
  "ambiguous_total": boolean,
  "warning_message": string | null,
  "items_summary": string | null
}
`;

  // Vision-capable models on Groq in priority order
  const models = ["qwen/qwen3.8-27b", "qwen/qwen3.6-27b", "llama-3.2-11b-vision-preview"];

  for (const model of models) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 9000);

      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: promptText },
                { type: "image_url", image_url: { url: formattedDataUrl } },
              ],
            },
          ],
          max_tokens: 512,
          response_format: { type: "json_object" },
        }),
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        const errorText = await res.text().catch(() => "");
        console.warn(`Groq Vision model ${model} request failed (${res.status}):`, errorText);
        continue; // Try next model if rate limited or unavailable
      }

      const data = await res.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) continue;

      const parsedJson = JSON.parse(content);

      const amountVal =
        typeof parsedJson.amount === "number" && !isNaN(parsedJson.amount) && parsedJson.amount > 0
          ? parsedJson.amount
          : null;

      const subtotalVal =
        typeof parsedJson.subtotal === "number" && !isNaN(parsedJson.subtotal) && parsedJson.subtotal > 0
          ? parsedJson.subtotal
          : null;

      const taxVal =
        typeof parsedJson.tax === "number" && !isNaN(parsedJson.tax) && parsedJson.tax >= 0
          ? parsedJson.tax
          : null;

      return {
        merchant: parsedJson.merchant || null,
        amount: amountVal,
        subtotal: subtotalVal,
        tax: taxVal,
        currency: parsedJson.currency || "INR",
        date: parsedJson.date || null,
        category: parsedJson.category || null,
        type: parsedJson.type === "income" ? "income" : "expense",
        isReadable: Boolean(parsedJson.is_readable ?? true),
        ambiguousTotal: Boolean(parsedJson.ambiguous_total || amountVal === null),
        warningMessage: parsedJson.warning_message || (amountVal === null ? "Extracted total is unreadable or missing. Please verify the amount manually." : null),
        itemsSummary: parsedJson.items_summary || null,
      };
    } catch (err) {
      console.warn(`Groq Vision fetch error for ${model}:`, err);
    }
  }

  return null;
}
