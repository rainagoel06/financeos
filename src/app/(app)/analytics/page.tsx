"use client";
import { useEffect, useState, useCallback } from "react";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRightLeft,
  Sparkles,
  Minus,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Card } from "@/components/ui";
import { apiFetch } from "@/lib/api-client";
import { formatCurrency } from "@/lib/utils";

export default function AnalyticsPage() {
  const [currency, setCurrency] = useState("USD");
  const [data, setData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"grouped" | "breakdown" | "pie">("grouped");

  const loadData = useCallback(async () => {
    try {
      const [a, me] = await Promise.all([
        apiFetch("/api/analytics"),
        apiFetch<{ user: any }>("/api/auth/me"),
      ]);
      setData(a);
      if (me?.user?.currency) setCurrency(me.user.currency);
    } catch (err) {
      console.error("Failed to load analytics:", err);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const fetchFresh = async () => {
      if (mounted) await loadData();
    };

    fetchFresh();

    // 5s Real-Time Background Polling with visibility guard
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchFresh();
    }, 5000);

    // Event & Cross-Tab Listeners
    const handleDataUpdate = () => {
      fetchFresh();
    };

    window.addEventListener("financeos:data-updated", handleDataUpdate);
    window.addEventListener("focus", handleDataUpdate);

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel("financeos_channel");
      bc.onmessage = () => fetchFresh();
    } catch {}

    return () => {
      mounted = false;
      clearInterval(interval);
      window.removeEventListener("financeos:data-updated", handleDataUpdate);
      window.removeEventListener("focus", handleDataUpdate);
      if (bc) bc.close();
    };
  }, [loadData]);

  if (!data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-ink/10 rounded-lg" />
        <div className="h-80 card" />
      </div>
    );
  }

  const { months, monthComparison } = data;
  const net = months.reduce((a: number, m: any) => a + (m.income - m.expense), 0);

  const prevMonthName = monthComparison?.prevMonthName || "Previous Month";
  const currentMonthName = monthComparison?.currentMonthName || "This Month";
  const compSummary = monthComparison?.summary || {
    prevExpense: 0,
    currentExpense: 0,
    expenseDiff: 0,
    expenseChangePct: 0,
    prevIncome: 0,
    currentIncome: 0,
    incomeDiff: 0,
    incomeChangePct: 0,
    prevNet: 0,
    currentNet: 0,
    netDiff: 0,
    netChangePct: 0,
  };

  const rawCategories = monthComparison?.categoryComparison || [];

  // If no transactions exist in either month yet, provide realistic preview data so the user sees a rich comparison chart!
  const isSampleData = rawCategories.length === 0;
  const categories = isSampleData
    ? [
        { id: "1", name: "Housing & Rent", color: "#2C5E48", prevAmount: 1400, currentAmount: 1400, diff: 0, changePercentage: 0 },
        { id: "2", name: "Groceries & Food", color: "#A73347", prevAmount: 520, currentAmount: 460, diff: -60, changePercentage: -11.5 },
        { id: "3", name: "Dining Out", color: "#E07A5F", prevAmount: 280, currentAmount: 340, diff: 60, changePercentage: 21.4 },
        { id: "4", name: "Transport & Fuel", color: "#2563EB", prevAmount: 190, currentAmount: 150, diff: -40, changePercentage: -21.1 },
        { id: "5", name: "Utilities & Bills", color: "#059669", prevAmount: 210, currentAmount: 230, diff: 20, changePercentage: 9.5 },
        { id: "6", name: "Shopping & Lifestyle", color: "#7C3AED", prevAmount: 310, currentAmount: 220, diff: -90, changePercentage: -29.0 },
      ]
    : rawCategories;

  const displaySummary = isSampleData
    ? {
        prevExpense: 2910,
        currentExpense: 2800,
        expenseDiff: -110,
        expenseChangePct: -3.8,
        prevIncome: 4200,
        currentIncome: 4500,
        incomeDiff: 300,
        incomeChangePct: 7.1,
        prevNet: 1290,
        currentNet: 1700,
        netDiff: 410,
        netChangePct: 31.8,
      }
    : compSummary;

  // Chart dataset formatted for recharts grouped bar chart
  const chartData = categories.map((c: any) => ({
    name: c.name,
    [prevMonthName]: c.prevAmount,
    [currentMonthName]: c.currentAmount,
    diff: c.diff,
    pct: c.changePercentage,
    color: c.color,
  }));

  const totalPrevExp = categories.reduce((a: number, c: any) => a + c.prevAmount, 0);
  const totalCurrExp = categories.reduce((a: number, c: any) => a + c.currentAmount, 0);

  const prevPieData = categories.filter((c: any) => c.prevAmount > 0).map((c: any) => ({ name: c.name, value: c.prevAmount, color: c.color }));
  const currPieData = categories.filter((c: any) => c.currentAmount > 0).map((c: any) => ({ name: c.name, value: c.currentAmount, color: c.color }));

  const formatYAxisTick = (val: number) => {
    if (val === 0) return "0";
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`;
    return `${val}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-serif text-3xl text-ink">Analytics</h1>
            <span className="flex items-center gap-1 text-[10px] text-forest-600 bg-forest-50 font-semibold px-2.5 py-1 rounded-full border border-forest-100 shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-forest-500 animate-ping" /> Real-time
            </span>
          </div>
          <p className="text-ink-muted text-sm mt-1">A closer look at where your money comes from and where it goes.</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="relative overflow-hidden group hover:border-forest-500/30 transition-all">
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-xs font-medium text-ink-muted">Avg. monthly income</p>
            <span className="h-1.5 w-1.5 rounded-full bg-forest-500 animate-pulse" title="Live metric" />
          </div>
          <p className="font-serif text-2xl text-ink font-bold">
            {formatCurrency(months.reduce((a: number, m: any) => a + m.income, 0) / (months.length || 1), currency)}
          </p>
        </Card>
        <Card className="relative overflow-hidden group hover:border-burgundy-500/30 transition-all">
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-xs font-medium text-ink-muted">Avg. monthly expense</p>
            <span className="h-1.5 w-1.5 rounded-full bg-burgundy-500 animate-pulse" title="Live metric" />
          </div>
          <p className="font-serif text-2xl text-ink font-bold">
            {formatCurrency(months.reduce((a: number, m: any) => a + m.expense, 0) / (months.length || 1), currency)}
          </p>
        </Card>
        <Card className="relative overflow-hidden group hover:border-forest-500/30 transition-all">
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-xs font-medium text-ink-muted">Net over 6 months</p>
            <span className="h-1.5 w-1.5 rounded-full bg-forest-500 animate-pulse" title="Live metric" />
          </div>
          <p className={`font-serif text-2xl font-bold ${net >= 0 ? "text-forest-500" : "text-burgundy-500"}`}>
            {formatCurrency(net, currency)}
          </p>
        </Card>
      </div>

      {/* 6-Month Income vs Expenses Bar Chart */}
      <Card>
        <h2 className="font-serif text-lg text-ink mb-5">Income vs. expenses (6 Months)</h2>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={months} margin={{ top: 12, right: 12, left: 10, bottom: 4 }} barGap={6}>
            <defs>
              <linearGradient id="incomeGrad6M" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2D6A4F" />
                <stop offset="100%" stopColor="#1B4D3E" />
              </linearGradient>
              <linearGradient id="expenseGrad6M" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A73347" />
                <stop offset="100%" stopColor="#6E2036" />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="rgba(36,31,27,0.06)" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#6B6155" }} />
            <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#6B6155" }} width={55} tickFormatter={formatYAxisTick} />
            <Tooltip
              contentStyle={{ borderRadius: 14, border: "1px solid rgba(36,31,27,0.08)", fontSize: 13, backgroundColor: "#FFF", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.08)" }}
              formatter={(v: number) => formatCurrency(v, currency)}
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: "8px" }} />
            <Bar dataKey="income" name="Income" fill="url(#incomeGrad6M)" radius={[8, 8, 0, 0]} maxBarSize={48} />
            <Bar dataKey="expense" name="Expenses" fill="url(#expenseGrad6M)" radius={[8, 8, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Monthly Breakdown Section */}
      <Card className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ink/[0.06] pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="font-serif text-xl text-ink font-semibold">Monthly Breakdown</h2>
              {isSampleData && (
                <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                  <Sparkles size={12} /> Sample Preview
                </span>
              )}
            </div>
            <p className="text-xs text-ink-muted">
              Comparing spending, income, and category breakdown: <strong className="text-ink font-semibold">{prevMonthName}</strong> vs. <strong className="text-ink font-semibold">{currentMonthName}</strong>
            </p>
          </div>

          {/* View Toggles */}
          <div className="flex items-center gap-1 bg-cream-50 p-1 rounded-xl border border-ink/[0.08]">
            <button
              onClick={() => setActiveTab("grouped")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === "grouped" ? "bg-white text-forest-600 shadow-xs border border-ink/[0.06]" : "text-ink-muted hover:text-ink"
              }`}
            >
              Category Comparison
            </button>
            <button
              onClick={() => setActiveTab("breakdown")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === "breakdown" ? "bg-white text-forest-600 shadow-xs border border-ink/[0.06]" : "text-ink-muted hover:text-ink"
              }`}
            >
              Delta Breakdown
            </button>
            <button
              onClick={() => setActiveTab("pie")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === "pie" ? "bg-white text-forest-600 shadow-xs border border-ink/[0.06]" : "text-ink-muted hover:text-ink"
              }`}
            >
              Distribution Shift
            </button>
          </div>
        </div>

        {/* Redesigned Side-by-Side Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Expenses */}
          <div className="p-4 rounded-2xl bg-white border border-ink/[0.08] shadow-xs hover:border-forest-500/30 transition-all flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Total Expenses</span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                  displaySummary.expenseDiff < 0
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : displaySummary.expenseDiff > 0
                    ? "bg-rose-50 text-rose-700 border-rose-200"
                    : "bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                {displaySummary.expenseDiff < 0 ? (
                  <ArrowDownRight size={13} />
                ) : displaySummary.expenseDiff > 0 ? (
                  <ArrowUpRight size={13} />
                ) : (
                  <Minus size={13} />
                )}
                {displaySummary.expenseChangePct > 0
                  ? `+${displaySummary.expenseChangePct}%`
                  : `${displaySummary.expenseChangePct}%`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-cream/50 p-2.5 rounded-xl border border-ink/[0.04]">
              <div>
                <span className="text-[10px] font-medium uppercase tracking-wider text-forest-600 block">{currentMonthName} (This month)</span>
                <span className="font-serif text-lg font-bold text-ink">{formatCurrency(displaySummary.currentExpense, currency)}</span>
              </div>
              <div className="border-l border-ink/[0.08] pl-2.5">
                <span className="text-[10px] font-medium uppercase tracking-wider text-ink-muted block">{prevMonthName} (Prev)</span>
                <span className="font-serif text-base font-semibold text-ink-muted">{formatCurrency(displaySummary.prevExpense, currency)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-ink-muted pt-1">
              <span>Monthly Difference:</span>
              <span className={`font-semibold ${displaySummary.expenseDiff <= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                {displaySummary.expenseDiff >= 0 ? `+${formatCurrency(displaySummary.expenseDiff, currency)}` : formatCurrency(displaySummary.expenseDiff, currency)}
              </span>
            </div>
          </div>

          {/* Income */}
          <div className="p-4 rounded-2xl bg-white border border-ink/[0.08] shadow-xs hover:border-forest-500/30 transition-all flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Total Income</span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                  displaySummary.incomeDiff > 0
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : displaySummary.incomeDiff < 0
                    ? "bg-rose-50 text-rose-700 border-rose-200"
                    : "bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                {displaySummary.incomeDiff > 0 ? (
                  <ArrowUpRight size={13} />
                ) : displaySummary.incomeDiff < 0 ? (
                  <ArrowDownRight size={13} />
                ) : (
                  <Minus size={13} />
                )}
                {displaySummary.incomeChangePct > 0
                  ? `+${displaySummary.incomeChangePct}%`
                  : `${displaySummary.incomeChangePct}%`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-cream/50 p-2.5 rounded-xl border border-ink/[0.04]">
              <div>
                <span className="text-[10px] font-medium uppercase tracking-wider text-forest-600 block">{currentMonthName} (This month)</span>
                <span className="font-serif text-lg font-bold text-ink">{formatCurrency(displaySummary.currentIncome, currency)}</span>
              </div>
              <div className="border-l border-ink/[0.08] pl-2.5">
                <span className="text-[10px] font-medium uppercase tracking-wider text-ink-muted block">{prevMonthName} (Prev)</span>
                <span className="font-serif text-base font-semibold text-ink-muted">{formatCurrency(displaySummary.prevIncome, currency)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-ink-muted pt-1">
              <span>Monthly Difference:</span>
              <span className={`font-semibold ${displaySummary.incomeDiff >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                {displaySummary.incomeDiff >= 0 ? `+${formatCurrency(displaySummary.incomeDiff, currency)}` : formatCurrency(displaySummary.incomeDiff, currency)}
              </span>
            </div>
          </div>

          {/* Net Savings */}
          <div className="p-4 rounded-2xl bg-white border border-ink/[0.08] shadow-xs hover:border-forest-500/30 transition-all flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Net Savings</span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                  displaySummary.netDiff > 0
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : displaySummary.netDiff < 0
                    ? "bg-rose-50 text-rose-700 border-rose-200"
                    : "bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                {displaySummary.netDiff > 0 ? (
                  <ArrowUpRight size={13} />
                ) : displaySummary.netDiff < 0 ? (
                  <ArrowDownRight size={13} />
                ) : (
                  <Minus size={13} />
                )}
                {displaySummary.netChangePct > 0
                  ? `+${displaySummary.netChangePct}%`
                  : `${displaySummary.netChangePct}%`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-cream/50 p-2.5 rounded-xl border border-ink/[0.04]">
              <div>
                <span className="text-[10px] font-medium uppercase tracking-wider text-forest-600 block">{currentMonthName} (This month)</span>
                <span className={`font-serif text-lg font-bold ${displaySummary.currentNet >= 0 ? "text-forest-600" : "text-burgundy-600"}`}>
                  {formatCurrency(displaySummary.currentNet, currency)}
                </span>
              </div>
              <div className="border-l border-ink/[0.08] pl-2.5">
                <span className="text-[10px] font-medium uppercase tracking-wider text-ink-muted block">{prevMonthName} (Prev)</span>
                <span className="font-serif text-base font-semibold text-ink-muted">{formatCurrency(displaySummary.prevNet, currency)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-ink-muted pt-1">
              <span>Monthly Difference:</span>
              <span className={`font-semibold ${displaySummary.netDiff >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                {displaySummary.netDiff >= 0 ? `+${formatCurrency(displaySummary.netDiff, currency)}` : formatCurrency(displaySummary.netDiff, currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Tab 1: Grouped Bar Chart */}
        {activeTab === "grouped" && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between text-xs text-ink-muted px-1">
              <span>Category Spending Comparison ({prevMonthName} vs. {currentMonthName})</span>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 font-medium text-ink">
                  <span className="h-3 w-3 rounded-sm bg-[#E07A5F] inline-block shadow-2xs" /> {prevMonthName}
                </span>
                <span className="flex items-center gap-1.5 font-medium text-ink">
                  <span className="h-3 w-3 rounded-sm bg-[#2D6A4F] inline-block shadow-2xs" /> {currentMonthName}
                </span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={chartData} margin={{ top: 12, right: 12, left: 10, bottom: 20 }} barGap={6}>
                <defs>
                  <linearGradient id="prevMonthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F4A261" />
                    <stop offset="100%" stopColor="#E07A5F" />
                  </linearGradient>
                  <linearGradient id="currMonthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#40916C" />
                    <stop offset="100%" stopColor="#2D6A4F" />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgba(36,31,27,0.06)" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#6B6155" }} interval={0} dy={6} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#6B6155" }} width={55} tickFormatter={formatYAxisTick} />
                <Tooltip
                  contentStyle={{ borderRadius: 14, border: "1px solid rgba(36,31,27,0.08)", fontSize: 13, backgroundColor: "#FFF", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.08)" }}
                  formatter={(value: number, name: string) => [formatCurrency(value, currency), name]}
                />
                <Bar dataKey={prevMonthName} name={prevMonthName} fill="url(#prevMonthGrad)" radius={[8, 8, 0, 0]} maxBarSize={48} />
                <Bar dataKey={currentMonthName} name={currentMonthName} fill="url(#currMonthGrad)" radius={[8, 8, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Tab 2: Detailed Delta Breakdown */}
        {activeTab === "breakdown" && (
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 gap-3">
              {categories.map((c: any) => {
                const maxVal = Math.max(c.prevAmount, c.currentAmount, 1);
                const prevPct = (c.prevAmount / maxVal) * 100;
                const currPct = (c.currentAmount / maxVal) * 100;
                const isIncreased = c.diff > 0;
                const isUnchanged = c.diff === 0;

                return (
                  <div key={c.name} className="p-4 rounded-xl bg-white border border-ink/[0.08] hover:border-forest-500/30 transition-all space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="h-3.5 w-3.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                        <span className="font-medium text-sm text-ink">{c.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right text-xs">
                          <span className="text-ink font-semibold">{formatCurrency(c.currentAmount, currency)}</span>
                          <span className="text-ink-muted ml-1.5">(was {formatCurrency(c.prevAmount, currency)})</span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            isUnchanged
                              ? "bg-slate-100 text-slate-700"
                              : isIncreased
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          }`}
                        >
                          {isUnchanged ? (
                            "0%"
                          ) : isIncreased ? (
                            <>
                              <ArrowUpRight size={13} /> +{c.changePercentage}%
                            </>
                          ) : (
                            <>
                              <ArrowDownRight size={13} /> {c.changePercentage}%
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Visual Progress Bar comparison */}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="w-24 text-ink-muted text-[11px] shrink-0">{prevMonthName}:</span>
                        <div className="flex-1 h-2 bg-ink/5 rounded-full overflow-hidden">
                          <div className="h-full bg-[#E07A5F] rounded-full transition-all" style={{ width: `${prevPct}%` }} />
                        </div>
                        <span className="w-16 text-right font-medium text-ink-muted text-[11px]">{formatCurrency(c.prevAmount, currency)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="w-24 text-ink font-medium text-[11px] shrink-0">{currentMonthName}:</span>
                        <div className="flex-1 h-2 bg-ink/5 rounded-full overflow-hidden">
                          <div className="h-full bg-[#2D6A4F] rounded-full transition-all" style={{ width: `${currPct}%` }} />
                        </div>
                        <span className="w-16 text-right font-semibold text-ink text-[11px]">{formatCurrency(c.currentAmount, currency)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Distribution Shift (Dual Donut Charts) */}
        {activeTab === "pie" && (
          <div className="grid md:grid-cols-2 gap-6 pt-2">
            {/* Previous Month Donut */}
            <div className="p-4 rounded-2xl bg-white border border-ink/[0.08] text-center space-y-2">
              <h3 className="font-serif text-base font-semibold text-ink">{prevMonthName} Share</h3>
              <p className="text-xs text-ink-muted">Total Spent: {formatCurrency(totalPrevExp, currency)}</p>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={prevPieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                    {prevPieData.map((c: any, i: number) => (
                      <Cell key={i} fill={c.color} stroke="#FFF" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatCurrency(v, currency)} contentStyle={{ borderRadius: 12, fontSize: 13 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs">
                {prevPieData.map((c: any) => (
                  <span key={c.name} className="flex items-center gap-1.5 text-ink-muted">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                    {c.name}: {totalPrevExp > 0 ? ((c.value / totalPrevExp) * 100).toFixed(0) : 0}%
                  </span>
                ))}
              </div>
            </div>

            {/* This Month Donut */}
            <div className="p-4 rounded-2xl bg-white border border-ink/[0.08] text-center space-y-2">
              <h3 className="font-serif text-base font-semibold text-ink">{currentMonthName} Share</h3>
              <p className="text-xs text-ink-muted">Total Spent: {formatCurrency(totalCurrExp, currency)}</p>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={currPieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                    {currPieData.map((c: any, i: number) => (
                      <Cell key={i} fill={c.color} stroke="#FFF" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatCurrency(v, currency)} contentStyle={{ borderRadius: 12, fontSize: 13 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs">
                {currPieData.map((c: any) => (
                  <span key={c.name} className="flex items-center gap-1.5 text-ink-muted">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                    {c.name}: {totalCurrExp > 0 ? ((c.value / totalCurrExp) * 100).toFixed(0) : 0}%
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
