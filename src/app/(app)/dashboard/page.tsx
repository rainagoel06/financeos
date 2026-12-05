"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Sparkles,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Cpu,
  Coins,
  Zap,
  DollarSign,
  Building,
  ShieldCheck,
  Lock,
  Globe,
  Compass,
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import StatCard from "@/components/StatCard";
import { Card } from "@/components/ui";
import { apiFetch } from "@/lib/api-client";
import { formatCurrency, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { InvestmentCategory } from "@/app/api/investments/route";

const ICON_MAP: Record<string, any> = {
  Cpu,
  TrendingUp,
  Coins,
  Zap,
  DollarSign,
  Building,
  ShieldCheck,
  Lock,
  Activity,
  Globe,
};

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState("USD");
  const [analytics, setAnalytics] = useState<any>(null);
  const [recent, setRecent] = useState<any[]>([]);
  const [showAllTx, setShowAllTx] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [budgets, setBudgets] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [insights, setInsights] = useState<any[]>([]);
  const [categories, setCategories] = useState<InvestmentCategory[]>([]);

  useEffect(() => {
    let mounted = true;

    async function load(showSkeleton = false) {
      if (showSkeleton) setLoading(true);
      try {
        const [me, a, tx, b, g, ins, inv] = await Promise.all([
          apiFetch<{ user: any }>("/api/auth/me"),
          apiFetch("/api/analytics"),
          apiFetch<{ transactions: any[] }>("/api/transactions?pageSize=20"),
          apiFetch<{ budgets: any[] }>("/api/budgets"),
          apiFetch<{ goals: any[] }>("/api/goals"),
          apiFetch<{ insights: any[] }>("/api/insights"),
          apiFetch<{ categories: InvestmentCategory[] }>("/api/investments"),
        ]);
        if (mounted) {
          setCurrency(me.user?.currency || "USD");
          setAnalytics(a);
          setRecent(tx.transactions);
          setBudgets(b.budgets.sort((x: any, y: any) => y.percent - x.percent).slice(0, 3));
          setGoals(g.goals.slice(0, 2));
          setInsights(ins.insights);
          if (inv?.categories) setCategories(inv.categories);
        }
      } catch (err) {
        console.error("Dashboard refresh error:", err);
      } finally {
        if (mounted && showSkeleton) setLoading(false);
      }
    }

    load(true);
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      load(false);
    }, 5000);
    const handleDataUpdate = () => load(false);

    window.addEventListener("financeos:data-updated", handleDataUpdate);
    window.addEventListener("focus", handleDataUpdate);

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel("financeos_channel");
      bc.onmessage = (e) => {
        if (e.data?.type === "financeos:data-updated") load(false);
      };
    } catch {}

    return () => {
      mounted = false;
      clearInterval(interval);
      window.removeEventListener("financeos:data-updated", handleDataUpdate);
      window.removeEventListener("focus", handleDataUpdate);
      if (bc) bc.close();
    };
  }, []);

  if (loading || !analytics) {
    return <DashboardSkeleton />;
  }

  const { summary, months } = analytics;
  const net = summary.monthIncome - summary.monthExpense;
  const topThreeTx = recent.slice(0, 3);
  const remainingTx = recent.slice(3);
  const topFourCategories = categories.slice(0, 4);
  const remainingSixCategories = categories.slice(4);

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-ink">Overview</h1>
        <p className="text-ink-muted text-sm mt-1">Here's how your money is moving this month.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total balance" value={formatCurrency(summary.balance, currency)} icon={Wallet} tone="accent" />
        <StatCard label="Income this month" value={formatCurrency(summary.monthIncome, currency)} icon={TrendingUp} tone="positive" />
        <StatCard label="Expenses this month" value={formatCurrency(summary.monthExpense, currency)} icon={TrendingDown} tone="negative" />
        <StatCard
          label="Net savings"
          value={formatCurrency(net, currency)}
          icon={PiggyBank}
          tone={net >= 0 ? "positive" : "negative"}
          sub={summary.totalSaved > 0 ? `${formatCurrency(summary.totalSaved, currency)} saved toward goals` : undefined}
        />
      </div>

      {/* Main Cash Flow Chart + AI Insights */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-serif text-lg text-ink">Cash flow, last 6 months</h2>
            </div>
            <div className="flex gap-4 text-xs text-ink-muted">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#2D6A4F]" />Income</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#A73347]" />Expenses</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={months} margin={{ top: 8, right: 12, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2D6A4F" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#2D6A4F" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A73347" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#A73347" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="rgba(36,31,27,0.06)" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#6B6155" }} />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#6B6155" }}
                width={55}
                tickFormatter={(v: number) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`)}
              />
              <Tooltip
                contentStyle={{ borderRadius: 14, border: "1px solid rgba(36,31,27,0.08)", fontSize: 13, backgroundColor: "#FFF", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.08)" }}
                formatter={(v: number) => formatCurrency(v, currency)}
              />
              <Area type="monotone" dataKey="income" stroke="#2D6A4F" strokeWidth={2.5} fill="url(#income)" />
              <Area type="monotone" dataKey="expense" stroke="#A73347" strokeWidth={2.5} fill="url(#expense)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card className="flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-lg text-ink">AI Insights</h2>
              <span className="flex items-center gap-1 text-[10px] text-forest-600 bg-forest-50 font-medium px-2 py-0.5 rounded-full border border-forest-100">
                <span className="h-1.5 w-1.5 rounded-full bg-forest-500 animate-ping" /> Real-time
              </span>
            </div>
            <Sparkles size={17} className="text-burgundy-500 animate-pulse" />
          </div>
          <div className="space-y-4 flex-1 overflow-y-auto max-h-[300px] pr-1">
            {insights.length === 0 && <p className="text-sm text-ink-muted">Nothing to report yet.</p>}
            {insights.map((i) => (
              <div key={i.id} className="pb-3.5 border-b border-ink/[0.06] last:border-0 last:pb-0 animate-fadeUp">
                <p className="text-sm font-medium text-ink">{i.title}</p>
                <p className="text-xs text-ink-muted mt-1 leading-relaxed">{i.body}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Transactions + Budgets Section */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Transactions Card (Top 3 + Dropdown for remaining) */}
        <Card className="lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-serif text-lg text-ink">Recent transactions</h2>
                <p className="text-xs text-ink-muted">Showing latest 3 transactions</p>
              </div>
              <Link href="/transactions" className="text-xs font-medium text-forest-500 hover:text-forest-600">
                View all page
              </Link>
            </div>

            {/* Top 3 Latest Transactions */}
            <div className="divide-y divide-ink/[0.06]">
              {recent.length === 0 && <p className="text-sm text-ink-muted py-6 text-center">No transactions yet. Add your first one.</p>}
              {topThreeTx.map((t) => (
                <div key={t.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="h-9 w-9 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold text-white"
                      style={{ backgroundColor: t.category?.color || "#6B6155" }}
                    >
                      {(t.category?.name || "?")[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{t.description}</p>
                      <p className="text-xs text-ink-muted">{t.category?.name || "Uncategorized"} · {formatDate(t.date)}</p>
                    </div>
                  </div>
                  <p className={cn("text-sm font-medium shrink-0", t.type === "income" ? "text-forest-500" : "text-burgundy-500")}>
                    {t.type === "income" ? "+" : "−"}{formatCurrency(t.amount, currency)}
                  </p>
                </div>
              ))}
            </div>

            {/* Dropdown / Collapsible for remaining transactions */}
            {remainingTx.length > 0 && (
              <div className="mt-2 border-t border-ink/[0.06] pt-3">
                <button
                  onClick={() => setShowAllTx(!showAllTx)}
                  className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-forest-600 hover:text-forest-700 bg-forest-50/60 hover:bg-forest-50 py-2.5 px-4 rounded-xl border border-forest-100 transition-all"
                >
                  <span>{showAllTx ? "Hide older transactions" : `Show ${remainingTx.length} older transaction${remainingTx.length === 1 ? "" : "s"} in dropdown`}</span>
                  <ChevronDown size={14} className={cn("transition-transform duration-200", showAllTx && "rotate-180")} />
                </button>

                {showAllTx && (
                  <div className="mt-3 divide-y divide-ink/[0.06] bg-cream-50/50 rounded-xl p-2 border border-ink/[0.06] max-h-72 overflow-y-auto animate-fadeUp">
                    {remainingTx.map((t) => (
                      <div key={t.id} className="flex items-center justify-between py-2.5 px-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold text-white"
                            style={{ backgroundColor: t.category?.color || "#6B6155" }}
                          >
                            {(t.category?.name || "?")[0]}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-ink truncate">{t.description}</p>
                            <p className="text-[11px] text-ink-muted">{t.category?.name || "Uncategorized"} · {formatDate(t.date)}</p>
                          </div>
                        </div>
                        <p className={cn("text-xs font-medium shrink-0", t.type === "income" ? "text-forest-500" : "text-burgundy-500")}>
                          {t.type === "income" ? "+" : "−"}{formatCurrency(t.amount, currency)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>

        {/* Financial Planning Card (Combining Budgets & Savings Goals) */}
        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-ink/[0.06]">
              <div>
                <h2 className="font-serif text-lg text-ink">Financial Planning</h2>
                <p className="text-[11px] text-ink-muted">Budgets & savings goals overview</p>
              </div>
              <Link href="/financial-planning" className="text-xs font-semibold text-forest-600 hover:text-forest-700 bg-forest-50 px-3 py-1 rounded-lg border border-forest-100 transition-all">
                Manage all
              </Link>
            </div>

            {/* Sub-section 1: Category Budgets */}
            <div className="space-y-3.5 mb-5">
              <div className="flex items-center justify-between text-xs font-bold text-ink uppercase tracking-wider">
                <span>Monthly Budgets</span>
                <span className="text-ink-muted font-normal text-[11px]">Spent / Limit</span>
              </div>
              {budgets.length === 0 && <p className="text-xs text-ink-muted py-2">No active budgets set up.</p>}
              {budgets.map((b) => (
                <div key={b.id}>
                  <div className="flex justify-between text-xs mb-1 font-medium">
                    <span className="text-ink">{b.category.name}</span>
                    <span className="text-ink-muted">
                      {formatCurrency(b.spent, currency)} / {formatCurrency(b.limit, currency)}
                    </span>
                  </div>
                  <div className="progress-track h-2">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, b.percent)}%`,
                        backgroundColor: b.percent >= 100 ? "#6E2036" : b.percent >= b.alertAt ? "#8C2C48" : "#1C3A2E",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Sub-section 2: Savings Goals */}
            <div className="pt-4 border-t border-ink/[0.06] space-y-3.5">
              <div className="flex items-center justify-between text-xs font-bold text-ink uppercase tracking-wider">
                <span>Savings Goals</span>
                <span className="text-ink-muted font-normal text-[11px]">Target %</span>
              </div>
              {goals.length === 0 && <p className="text-xs text-ink-muted py-2">No active goals set up.</p>}
              {goals.map((g) => {
                const pct = Math.min(100, (g.savedAmount / g.targetAmount) * 100);
                return (
                  <div key={g.id}>
                    <div className="flex justify-between text-xs mb-1 font-medium">
                      <span className="text-ink">{g.name}</span>
                      <span className="text-ink-muted">{pct.toFixed(0)}%</span>
                    </div>
                    <div className="progress-track h-2">
                      <div className="progress-fill" style={{ width: `${pct}%`, backgroundColor: g.color || "#1C3A2E" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>

      {/* Top Investment Categories Section - Placed Below Recent Transactions */}
      <Card className="animate-fadeUp">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-xl text-ink flex items-center gap-2">
                Top Investment Categories <Compass size={20} className="text-forest-500 animate-spin" style={{ animationDuration: "12s" }} />
              </h2>
              <span className="flex items-center gap-1 text-[10px] text-forest-600 bg-forest-50 font-semibold px-2.5 py-0.5 rounded-full border border-forest-100 shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-forest-500 animate-ping" /> Real-Time Trends
              </span>
            </div>
            <p className="text-xs text-ink-muted mt-1">
              Showing top 4 investment sectors based on real-time market trends. Click View all for remaining 6.
            </p>
          </div>

          <button
            onClick={() => setShowAllCategories(!showAllCategories)}
            className="self-start sm:self-center inline-flex items-center gap-1.5 text-xs font-semibold text-forest-600 hover:text-forest-700 bg-forest-50/70 hover:bg-forest-50 px-3 py-1.5 rounded-lg border border-forest-100 transition-all"
          >
            <span>{showAllCategories ? "Show Top 4 Only" : "View All (10 Categories)"}</span>
            <ChevronDown size={14} className={cn("transition-transform duration-200", showAllCategories && "rotate-180")} />
          </button>
        </div>

        {/* Top 4 Categories */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-4">
          {topFourCategories.map((cat, idx) => (
            <CategoryCard key={cat.id} cat={cat} rank={idx + 1} />
          ))}
        </div>

        {/* Remaining 6 Categories Collapsible Dropdown */}
        {remainingSixCategories.length > 0 && (
          <div className="mt-4 border-t border-ink/[0.06] pt-4">
            <button
              onClick={() => setShowAllCategories(!showAllCategories)}
              className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-forest-600 hover:text-forest-700 bg-forest-50/60 hover:bg-forest-50 py-3 px-4 rounded-xl border border-forest-100 transition-all shadow-xs"
            >
              <span>{showAllCategories ? "Hide remaining 6 categories" : "View all remaining 6 categories in dropdown"}</span>
              <ChevronDown size={15} className={cn("transition-transform duration-200", showAllCategories && "rotate-180")} />
            </button>

            {showAllCategories && (
              <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-2 gap-4 animate-fadeUp">
                {remainingSixCategories.map((cat, idx) => (
                  <CategoryCard key={cat.id} cat={cat} rank={idx + 5} />
                ))}
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

function CategoryCard({ cat, rank }: { cat: InvestmentCategory; rank: number }) {
  const IconComp = ICON_MAP[cat.icon] || Cpu;
  const isUp = cat.change24h >= 0;

  return (
    <div className="p-4 rounded-2xl border border-ink/[0.08] bg-cream-50/40 hover:bg-white hover:border-forest-200 hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-forest-50 border border-forest-100 flex items-center justify-center shrink-0 text-forest-700 font-bold">
              <IconComp size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-forest-600 uppercase tracking-wider">#{rank} Category</span>
                <span
                  className={cn(
                    "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                    cat.riskLevel === "Low"
                      ? "bg-forest-50 text-forest-700 border-forest-100"
                      : cat.riskLevel === "Medium"
                      ? "bg-amber-50 text-amber-700 border-amber-100"
                      : "bg-burgundy-50 text-burgundy-700 border-burgundy-100"
                  )}
                >
                  {cat.riskLevel} Risk
                </span>
              </div>
              <h3 className="font-serif text-base font-bold text-ink leading-tight mt-0.5">{cat.name}</h3>
            </div>
          </div>

          <span className="shrink-0 text-xs font-semibold px-2.5 py-1 rounded-lg bg-ink/5 text-ink-muted border border-ink/5">
            {cat.marketTrend}
          </span>
        </div>

        <p className="text-xs text-ink-muted leading-relaxed mb-3.5">{cat.tagline}</p>

        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          <span className="text-[11px] font-medium text-ink-muted mr-1">Top Benchmark Assets:</span>
          {cat.topAssets.map((symbol) => (
            <span key={symbol} className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-cream-100/70 border border-ink/[0.08] text-ink">
              {symbol}
            </span>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t border-ink/[0.06] flex items-center justify-between text-xs">
        <div>
          <span className="text-[11px] text-ink-muted">Est. Yield/Return: </span>
          <span className="font-bold text-ink">{cat.avgYield}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-ink-muted font-medium">YTD: +{cat.returnYTD}%</span>
          <span
            className={cn(
              "inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full border",
              isUp ? "bg-forest-50 text-forest-600 border-forest-100" : "bg-burgundy-50 text-burgundy-600 border border-burgundy-100"
            )}
          >
            {isUp ? <ArrowUpRight size={11} className="mr-0.5" /> : <ArrowDownRight size={11} className="mr-0.5" />}
            {isUp ? "+" : ""}{cat.change24h}%
          </span>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-8 w-48 bg-ink/10 rounded-lg" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 card" />
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-80 card" />
        <div className="h-80 card" />
      </div>
    </div>
  );
}


