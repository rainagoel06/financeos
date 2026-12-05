import React from "react";
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  BarChart3,
  Bell,
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
} from "lucide-react";

export default function DashboardPreview() {
  return (
    // aria-hidden prevents Safari Reader Mode from extracting this mock UI's text
    <div className="w-full max-w-2xl mx-auto lg:max-w-none" aria-hidden="true" role="presentation">
      {/* Outer Card Mockup */}
      <div className="relative rounded-2xl sm:rounded-3xl bg-white border border-ink/[0.08] shadow-[0_20px_50px_rgba(28,58,46,0.08),0_4px_16px_rgba(36,31,27,0.04)] overflow-hidden flex flex-row transition-all duration-300 hover:shadow-[0_28px_65px_rgba(28,58,46,0.12)]">
        {/* Left Mockup Sidebar — using div instead of aside/nav to avoid Reader Mode triggers */}
        <div className="w-28 sm:w-36 shrink-0 bg-forest-600 text-cream-50 p-3 sm:p-4 flex flex-col justify-between select-none">
          <div>
            <div className="font-serif text-xs sm:text-sm font-semibold tracking-tight text-white mb-4 sm:mb-6">
              FinanceOS
            </div>

            <div className="space-y-1 text-[10px] sm:text-[11px]">
              {/* Dashboard Tab (Active) */}
              <div className="flex items-center gap-1.5 sm:gap-2 px-2 py-1.5 rounded-lg bg-forest-400 text-white font-medium shadow-xs">
                <LayoutDashboard size={12} className="text-emerald-300 shrink-0" />
                <span className="truncate">Dashboard</span>
              </div>

              {/* Transactions Tab */}
              <div className="flex items-center gap-1.5 sm:gap-2 px-2 py-1.5 rounded-lg text-cream-100/70 hover:text-white transition-colors cursor-default">
                <ArrowLeftRight size={12} className="shrink-0" />
                <span className="truncate">Transactions</span>
              </div>

              {/* Financial Planning Tab */}
              <div className="flex items-center gap-1.5 sm:gap-2 px-2 py-1.5 rounded-lg text-cream-100/70 hover:text-white transition-colors cursor-default">
                <PiggyBank size={12} className="shrink-0" />
                <span className="truncate">Financial Planning</span>
              </div>

              {/* Analytics Tab */}
              <div className="flex items-center gap-1.5 sm:gap-2 px-2 py-1.5 rounded-lg text-cream-100/70 hover:text-white transition-colors cursor-default">
                <BarChart3 size={12} className="shrink-0" />
                <span className="truncate">Analytics</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Mockup Dashboard Panel — using div instead of main */}
        <div className="flex-1 bg-[#FAF8F4] p-3 sm:p-4 select-none min-w-0 flex flex-col justify-between space-y-3">
          {/* Header Bar */}
          <div className="flex items-start justify-between">
            <div>
              <div className="font-serif text-sm sm:text-base font-semibold text-ink leading-tight">
                Overview
              </div>
              <div className="text-[9px] sm:text-[10px] text-ink-muted mt-0.5">
                Here's how your money is moving this month.
              </div>
            </div>

            <div className="relative p-1 rounded-full text-ink-muted bg-white border border-ink/[0.06] shadow-xs">
              <Bell size={11} className="text-ink-muted" />
              <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-burgundy-500 ring-1 ring-white" />
            </div>
          </div>

          {/* 4 Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
            {/* Card 1: Total Balance */}
            <div className="bg-white rounded-xl p-2 sm:p-2.5 border border-ink/[0.06] shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[8px] sm:text-[9px] text-ink-muted truncate">Total balance</span>
                <div className="h-4 w-4 rounded-full bg-forest-500 text-white flex items-center justify-center shrink-0">
                  <Wallet size={8} />
                </div>
              </div>
              <div className="font-semibold text-[11px] sm:text-xs text-ink tracking-tight mt-1">
                ₹35,257.65
              </div>
            </div>

            {/* Card 2: Income this month */}
            <div className="bg-white rounded-xl p-2 sm:p-2.5 border border-ink/[0.06] shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[8px] sm:text-[9px] text-ink-muted truncate">Income this month</span>
                <div className="h-4 w-4 rounded-full bg-forest-500 text-emerald-300 flex items-center justify-center shrink-0">
                  <TrendingUp size={8} />
                </div>
              </div>
              <div className="font-semibold text-[11px] sm:text-xs text-ink tracking-tight mt-1">
                ₹25,000.00
              </div>
            </div>

            {/* Card 3: Expenses this month */}
            <div className="bg-white rounded-xl p-2 sm:p-2.5 border border-ink/[0.06] shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[8px] sm:text-[9px] text-ink-muted truncate">Expenses this month</span>
                <div className="h-4 w-4 rounded-full bg-burgundy-500 text-white flex items-center justify-center shrink-0">
                  <TrendingDown size={8} />
                </div>
              </div>
              <div className="font-semibold text-[11px] sm:text-xs text-ink tracking-tight mt-1">
                ₹12,642.35
              </div>
            </div>

            {/* Card 4: Net savings */}
            <div className="bg-white rounded-xl p-2 sm:p-2.5 border border-ink/[0.06] shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[8px] sm:text-[9px] text-ink-muted truncate">Net savings</span>
                <div className="h-4 w-4 rounded-full bg-forest-500 text-emerald-300 flex items-center justify-center shrink-0">
                  <PiggyBank size={8} />
                </div>
              </div>
              <div>
                <div className="font-semibold text-[11px] sm:text-xs text-ink tracking-tight mt-1">
                  ₹12,357.65
                </div>
                <div className="text-[7px] sm:text-[8px] text-ink-muted truncate mt-0.5">
                  ₹50.00 saved toward goals
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Grid: Cash Flow Chart + AI Insights */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            {/* Cash Flow Chart */}
            <div className="sm:col-span-7 bg-white rounded-xl p-2.5 border border-ink/[0.06] shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-serif text-[10px] sm:text-[11px] font-semibold text-ink">
                  Cash flow, last 6 months
                </span>
                <div className="flex items-center gap-2 text-[7.5px] text-ink-muted">
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-forest-500" />
                    Income
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-burgundy-500" />
                    Expenses
                  </span>
                </div>
              </div>

              {/* Chart SVG with smooth curves matching screenshot */}
              <div className="w-full h-24 sm:h-28 relative">
                <svg
                  viewBox="0 0 280 110"
                  className="w-full h-full overflow-visible"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="chartIncomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1C3A2E" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#1C3A2E" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="chartExpenseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8C2C48" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#8C2C48" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Grid Lines & Y-Axis Labels */}
                  <g className="text-[7px] fill-ink-muted/80">
                    <text x="2" y="16">25k</text>
                    <line x1="22" y1="14" x2="276" y2="14" stroke="#241F1B" strokeOpacity="0.05" strokeDasharray="2 2" />

                    <text x="2" y="36">20k</text>
                    <line x1="22" y1="34" x2="276" y2="34" stroke="#241F1B" strokeOpacity="0.05" strokeDasharray="2 2" />

                    <text x="2" y="56">13k</text>
                    <line x1="22" y1="54" x2="276" y2="54" stroke="#241F1B" strokeOpacity="0.05" strokeDasharray="2 2" />

                    <text x="4" y="76">7k</text>
                    <line x1="22" y1="74" x2="276" y2="74" stroke="#241F1B" strokeOpacity="0.05" strokeDasharray="2 2" />

                    <text x="6" y="96">0</text>
                    <line x1="22" y1="94" x2="276" y2="94" stroke="#241F1B" strokeOpacity="0.08" />
                  </g>

                  {/* Income Filled Area & Stroke */}
                  <path
                    d="M 28,94 L 170,94 C 188,94 200,32 222,28 C 242,24 256,15 274,14 L 274,94 Z"
                    fill="url(#chartIncomeGrad)"
                  />
                  <path
                    d="M 28,94 L 170,94 C 188,94 200,32 222,28 C 242,24 256,15 274,14"
                    fill="none"
                    stroke="#1C3A2E"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />

                  {/* Expense Filled Area & Stroke */}
                  <path
                    d="M 28,94 L 170,94 C 188,94 202,70 222,66 C 240,62 256,54 274,52 L 274,94 Z"
                    fill="url(#chartExpenseGrad)"
                  />
                  <path
                    d="M 28,94 L 170,94 C 188,94 202,70 222,66 C 240,62 256,54 274,52"
                    fill="none"
                    stroke="#8C2C48"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />

                  {/* X-Axis Labels */}
                  <g className="text-[7px] fill-ink-muted/80">
                    <text x="28" y="106" textAnchor="middle">May</text>
                    <text x="77" y="106" textAnchor="middle">Jun</text>
                    <text x="126" y="106" textAnchor="middle">Jul</text>
                    <text x="175" y="106" textAnchor="middle">Aug</text>
                    <text x="224" y="106" textAnchor="middle">Sep</text>
                    <text x="270" y="106" textAnchor="middle">Oct</text>
                  </g>
                </svg>
              </div>
            </div>

            {/* AI Insights Card */}
            <div className="sm:col-span-5 bg-white rounded-xl p-2.5 border border-ink/[0.06] shadow-xs flex flex-col justify-between space-y-2">
              <div className="flex items-center justify-between pb-1 border-b border-ink/[0.04]">
                <div className="flex items-center gap-1.5">
                  <span className="font-serif text-[10px] sm:text-[11px] font-semibold text-ink">
                    AI Insights
                  </span>
                  <span className="text-[7px] font-semibold bg-forest-50 text-forest-600 px-1.5 py-0.2 rounded-full border border-forest-100/60">
                    Real-time
                  </span>
                </div>
                <ArrowUpRight size={10} className="text-burgundy-500" />
              </div>

              {/* Insight 1 */}
              <div className="space-y-0.5">
                <div className="text-[8px] font-bold text-ink leading-tight">
                  Spending is trending up
                </div>
                <div className="text-[7px] text-ink-muted leading-[1.2]">
                  You've spent 38% more this month so far compared to last month (₹9,101.12 → ₹12,642.35).
                </div>
              </div>

              {/* Insight 2 */}
              <div className="space-y-0.5">
                <div className="text-[8px] font-bold text-ink leading-tight">
                  Healthy savings rate
                </div>
                <div className="text-[7px] text-ink-muted leading-[1.2]">
                  You're saving about 49% of income this month. That's a strong buffer — consider directing some of it towards goals.
                </div>
              </div>

              {/* Insight 3 */}
              <div className="space-y-0.5">
                <div className="text-[8px] font-bold text-ink leading-tight">
                  Transport is your biggest expense
                </div>
                <div className="text-[7px] text-ink-muted leading-[1.2]">
                  Transport makes up 34% of this month's spending (₹4,300.00 total). That's a large concentration in one category — a small cut here goes a long way.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
