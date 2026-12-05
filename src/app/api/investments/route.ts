import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export type InvestmentCategory = {
  id: string;
  name: string;
  tagline: string;
  marketTrend: "Strong Buy" | "Bullish" | "Steady" | "High Yield" | "Defensive";
  returnYTD: number;
  change24h: number;
  riskLevel: "Low" | "Medium" | "High";
  topAssets: string[];
  icon: string;
  avgYield: string;
  trendDirection: "up" | "down";
};

const CATEGORIES_DATA: Omit<InvestmentCategory, "returnYTD" | "change24h" | "trendDirection">[] = [
  {
    id: "ai-tech",
    name: "Artificial Intelligence & Semiconductors",
    tagline: "High-growth tech infrastructure driving global computing demand.",
    marketTrend: "Strong Buy",
    riskLevel: "Medium",
    topAssets: ["NVDA", "MSFT", "TSM", "AMD"],
    icon: "Cpu",
    avgYield: "18.5% - 32.0% p.a.",
  },
  {
    id: "broad-index",
    name: "S&P 500 & Total Market ETFs",
    tagline: "Core wealth building funds providing broad exposure to top US companies.",
    marketTrend: "Steady",
    riskLevel: "Low",
    topAssets: ["SPY", "VOO", "VTI", "QQQ"],
    icon: "TrendingUp",
    avgYield: "10.2% - 14.5% p.a.",
  },
  {
    id: "digital-crypto",
    name: "Cryptocurrency & Web3 Assets",
    tagline: "Decentralized digital stores of value & smart contract platforms.",
    marketTrend: "Bullish",
    riskLevel: "High",
    topAssets: ["BTC", "ETH", "SOL", "AVAX"],
    icon: "Coins",
    avgYield: "25.0% - 60.0% p.a.",
  },
  {
    id: "renewable-energy",
    name: "Clean & Renewable Energy",
    tagline: "Solar, wind, EV grid & sustainable energy transition technology.",
    marketTrend: "Bullish",
    riskLevel: "Medium",
    topAssets: ["TSLA", "ENPH", "ICLN", "FSLR"],
    icon: "Zap",
    avgYield: "12.0% - 20.0% p.a.",
  },
  {
    id: "dividend-kings",
    name: "Blue-Chip Dividend Aristocrats",
    tagline: "Established industry leaders paying reliable quarterly cash dividends.",
    marketTrend: "High Yield",
    riskLevel: "Low",
    topAssets: ["JNJ", "PG", "KO", "PEP"],
    icon: "DollarSign",
    avgYield: "4.5% - 6.2% Dividend Yield",
  },
  {
    id: "reits-realestate",
    name: "Real Estate Investment Trusts (REITs)",
    tagline: "Commercial, industrial & residential real estate income funds.",
    marketTrend: "High Yield",
    riskLevel: "Medium",
    topAssets: ["VNQ", "O", "AMT", "PLD"],
    icon: "Building",
    avgYield: "6.8% - 9.4% Annual Distribution",
  },
  {
    id: "precious-metals",
    name: "Gold & Precious Metals",
    tagline: "Physical commodity safe-haven against market volatility & inflation.",
    marketTrend: "Defensive",
    riskLevel: "Low",
    topAssets: ["GLD", "IAU", "SLV", "GDX"],
    icon: "ShieldCheck",
    avgYield: "8.0% - 16.0% Hedge",
  },
  {
    id: "global-bonds",
    name: "Treasuries & Government Bonds",
    tagline: "Guaranteed fixed-income yield backed by sovereign credit.",
    marketTrend: "Defensive",
    riskLevel: "Low",
    topAssets: ["TLT", "BND", "SHY", "IEF"],
    icon: "Lock",
    avgYield: "4.8% - 5.5% Fixed APY",
  },
  {
    id: "healthcare-bio",
    name: "Healthcare & Biotech Innovation",
    tagline: "Pharmaceuticals, medical devices & next-gen genomic therapies.",
    marketTrend: "Steady",
    riskLevel: "Medium",
    topAssets: ["LLY", "NVO", "PFE", "XLV"],
    icon: "Activity",
    avgYield: "11.0% - 19.5% p.a.",
  },
  {
    id: "emerging-markets",
    name: "Emerging Market Economies",
    tagline: "Rapidly expanding developing economies across Asia & Latin America.",
    marketTrend: "Bullish",
    riskLevel: "High",
    topAssets: ["EEM", "VWO", "INDA", "MCHI"],
    icon: "Globe",
    avgYield: "9.5% - 17.0% p.a.",
  },
];

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const now = Date.now();
  const baseReturns = [28.4, 14.2, 45.8, 16.4, 8.5, 11.2, 18.6, 5.2, 13.8, 10.5];
  const base24h = [2.85, 0.92, 4.12, 1.45, 0.35, 0.88, 1.20, 0.05, 0.65, -0.45];

  const categories: InvestmentCategory[] = CATEGORIES_DATA.map((cat, idx) => {
    // Generate slight real-time live market fluctuations every poll
    const seed = (now / 3500 + idx * 97) % 100;
    const microVar = Math.sin(seed) * 0.15;
    const returnYTD = Number((baseReturns[idx] + microVar * 0.8).toFixed(1));
    const change24h = Number((base24h[idx] + microVar * 0.3).toFixed(2));

    return {
      ...cat,
      returnYTD,
      change24h,
      trendDirection: change24h >= 0 ? "up" : "down",
    };
  });

  return NextResponse.json({ categories, live: true });
}

