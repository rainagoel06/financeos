import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import DashboardPreview from "@/components/DashboardPreview";
import {
  Sparkles,
  PiggyBank,
  TrendingUp,
  BarChart3,
  Check,
  ArrowRight,
  ArrowUpRight,
  Zap,
  Wallet,
  Bell,
  CheckCircle2,
  Lock,
  Star,
  ShieldCheck,
  Info,
} from "lucide-react";

export default async function RootPage() {
  const user = await getCurrentUser();

  return (
    <div role="application" className="min-h-screen bg-cream text-ink flex flex-col font-sans selection:bg-forest-500 selection:text-cream-50 scroll-smooth">
      {/* Top Navbar */}
      <div className="sticky top-0 z-50 bg-cream/90 backdrop-blur-md border-b border-ink/[0.06] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="font-serif text-2xl font-bold tracking-tight text-forest-600 flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-xl bg-forest-500 text-cream-50 flex items-center justify-center font-serif text-lg font-semibold">F</span>
            FinanceOS
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-ink-muted">
            <Link
              href="/"
              className="text-forest-600 font-semibold relative py-1 after:content-[''] after:absolute after:-bottom-1.5 after:left-0 after:right-0 after:h-[2px] after:bg-forest-600 after:rounded-full"
            >
              Home
            </Link>
            <Link href="/features" className="hover:text-forest-600 transition-colors">
              Features
            </Link>
            <a href="/#how-it-works" className="hover:text-forest-600 transition-colors">
              How It Works
            </a>
            <Link href="/about" className="hover:text-forest-600 transition-colors">
              About
            </Link>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 bg-forest-500 text-cream-50 hover:bg-forest-600 px-6 py-2.5 rounded-full text-sm font-medium transition-all shadow-sm active:scale-95"
              >
                Go to Dashboard <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex text-sm font-medium text-ink-muted hover:text-forest-600 transition-colors px-3 py-2"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 bg-forest-500 text-cream-50 hover:bg-forest-600 px-6 py-2.5 rounded-full text-sm font-medium transition-all shadow-sm active:scale-95"
                >
                  Get started <ArrowRight size={15} />
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Hero Section (#home) */}
      <div id="home" className="relative pt-10 pb-16 lg:pt-16 lg:pb-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Column: Hero Text */}
            <div className="lg:col-span-5 flex flex-col items-start space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-1.5 bg-[#E2EBE4] border border-[#CBDAD2]/60 text-forest-600 text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-2xs">
                <ArrowUpRight size={14} className="stroke-[2.5]" />
                Your money, in better focus
              </div>

              {/* Headline */}
              <div className="font-serif text-5xl sm:text-6xl lg:text-[64px] text-ink font-semibold tracking-[-0.025em] leading-[1.08]">
                A <span className="text-forest-600">clearer picture</span> of{" "}
                <span className="block">your money.</span>
              </div>

              {/* Subtitle */}
              <div className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-lg">
                Track your cash flow, set budgets, build savings goals, and get AI-powered insights — all in one place.
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href={user ? "/dashboard" : "/signup"}
                  className="inline-flex items-center justify-center gap-2 bg-forest-500 text-cream-50 hover:bg-forest-600 text-base font-medium px-7 py-3.5 rounded-full shadow-md hover:shadow-lg transition-all active:scale-98"
                >
                  Explore your dashboard <ArrowRight size={16} />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center bg-white text-ink border border-ink/15 hover:border-forest-500/40 hover:bg-forest-50 text-base font-medium px-7 py-3.5 rounded-full transition-all shadow-2xs"
                >
                  See how it works
                </a>
              </div>
            </div>

            {/* Right Column: High Fidelity Dashboard Preview Mockup */}
            <div className="lg:col-span-7 w-full">
              <DashboardPreview />
            </div>
          </div>
        </div>
      </div>

      {/* Features Section (#features) */}
      <div id="features" className="py-20 bg-white border-t border-ink/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold text-forest-500 uppercase tracking-widest">Core Capabilities</span>
            <div className="font-serif text-3xl sm:text-4xl text-ink font-semibold mt-2">
              Built for clarity, speed, and real-time control.
            </div>
            <div className="text-ink-muted text-sm sm:text-base mt-3">
              FinanceOS combines intelligent budgeting, visual cash flow analytics, and instant automated insights into one unified system.
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-cream p-6 rounded-2xl border border-ink/[0.06] hover:border-forest-500/30 transition-all group shadow-xs hover:shadow-md">
              <div className="h-12 w-12 rounded-xl bg-forest-50 text-forest-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Sparkles size={22} />
              </div>
              <div className="font-serif text-xl font-medium text-ink mb-2">Real-Time AI Insights</div>
              <div className="text-sm text-ink-muted leading-relaxed">
                Automated rule engine detects spending shifts, budget warnings, and savings rate trends live directly on your dashboard.
              </div>
            </div>

            {/* Feature 2 */}
            <div className="bg-cream p-6 rounded-2xl border border-ink/[0.06] hover:border-forest-500/30 transition-all group shadow-xs hover:shadow-md">
              <div className="h-12 w-12 rounded-xl bg-forest-50 text-forest-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Bell size={22} />
              </div>
              <div className="font-serif text-xl font-medium text-ink mb-2">Header Notification Popups</div>
              <div className="text-sm text-ink-muted leading-relaxed">
                Instant budget cap warnings and goal milestone alerts pop directly in your top bell icon without cluttering your workflow.
              </div>
            </div>

            {/* Feature 3 */}
            <div className="bg-cream p-6 rounded-2xl border border-ink/[0.06] hover:border-forest-500/30 transition-all group shadow-xs hover:shadow-md">
              <div className="h-12 w-12 rounded-xl bg-forest-50 text-forest-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <PiggyBank size={22} />
              </div>
              <div className="font-serif text-xl font-medium text-ink mb-2">Smart Category Budgets</div>
              <div className="text-sm text-ink-muted leading-relaxed">
                Set category limits and alert thresholds. Visual progress bars keep you on track long before month-end.
              </div>
            </div>

            {/* Feature 4 */}
            <div className="bg-cream p-6 rounded-2xl border border-ink/[0.06] hover:border-forest-500/30 transition-all group shadow-xs hover:shadow-md">
              <div className="h-12 w-12 rounded-xl bg-forest-50 text-forest-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <BarChart3 size={22} />
              </div>
              <div className="font-serif text-xl font-medium text-ink mb-2">Cash Flow Analytics</div>
              <div className="text-sm text-ink-muted leading-relaxed">
                6-month visual trends and income vs expense breakdowns give you a clear bird's-eye view of your net worth trajectory.
              </div>
            </div>

            {/* Feature 5 */}
            <div className="bg-cream p-6 rounded-2xl border border-ink/[0.06] hover:border-forest-500/30 transition-all group shadow-xs hover:shadow-md">
              <div className="h-12 w-12 rounded-xl bg-forest-50 text-forest-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Zap size={22} />
              </div>
              <div className="font-serif text-xl font-medium text-ink mb-2">Savings Goals Tracker</div>
              <div className="text-sm text-ink-muted leading-relaxed">
                Create target milestones with deadlines and track percentage contributions toward your dream purchases and emergency funds.
              </div>
            </div>

            {/* Feature 6 */}
            <div className="bg-cream p-6 rounded-2xl border border-ink/[0.06] hover:border-forest-500/30 transition-all group shadow-xs hover:shadow-md">
              <div className="h-12 w-12 rounded-xl bg-forest-50 text-forest-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Lock size={22} />
              </div>
              <div className="font-serif text-xl font-medium text-ink mb-2">100% Private Database</div>
              <div className="text-sm text-ink-muted leading-relaxed">
                Your data is stored in your personal database with bcrypt password hashing and secure JWT session handling.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works Section (#how-it-works) */}
      <div id="how-it-works" className="py-20 bg-cream border-t border-ink/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold text-forest-500 uppercase tracking-widest">Step-By-Step Workflow</span>
            <div className="font-serif text-3xl sm:text-4xl text-ink font-semibold mt-2">
              How FinanceOS Works for You
            </div>
            <div className="text-ink-muted text-sm sm:text-base mt-3">
              Experience seamless financial management in three simple steps designed for effortless control.
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="bg-white p-8 rounded-2xl border border-ink/[0.08] flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="h-10 w-10 rounded-xl bg-forest-500 text-cream-50 flex items-center justify-center font-bold text-lg">
                    1
                  </span>
                  <span className="text-xs font-semibold text-forest-600 bg-forest-50 px-3 py-1 rounded-full border border-forest-100">
                    Setup
                  </span>
                </div>
                <div className="font-serif text-xl font-bold text-ink mb-3">Create Your Workspace</div>
                <div className="text-sm text-ink-muted leading-relaxed">
                  Sign up in seconds with no credit card required. Set your preferred currency and configure your personal financial dashboard.
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-8 rounded-2xl border border-ink/[0.08] flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="h-10 w-10 rounded-xl bg-forest-500 text-cream-50 flex items-center justify-center font-bold text-lg">
                    2
                  </span>
                  <span className="text-xs font-semibold text-forest-600 bg-forest-50 px-3 py-1 rounded-full border border-forest-100">
                    Plan & Track
                  </span>
                </div>
                <div className="font-serif text-xl font-bold text-ink mb-3">Set Budgets & Goals</div>
                <div className="text-sm text-ink-muted leading-relaxed">
                  Establish monthly category budgets and long-term savings goals under a single unified Financial Planning view.
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-8 rounded-2xl border border-ink/[0.08] flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="h-10 w-10 rounded-xl bg-forest-500 text-cream-50 flex items-center justify-center font-bold text-lg">
                    3
                  </span>
                  <span className="text-xs font-semibold text-forest-600 bg-forest-50 px-3 py-1 rounded-full border border-forest-100">
                    Automate
                  </span>
                </div>
                <div className="font-serif text-xl font-bold text-ink mb-3">Get Real-Time AI Insights</div>
                <div className="text-sm text-ink-muted leading-relaxed">
                  Enjoy live background polling for automated spending notifications in your header bell and actionable AI insights on your main board.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* About Section (#about) */}
      <div id="about" className="py-20 bg-white border-t border-ink/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 bg-forest-50 border border-forest-100 text-forest-600 text-xs font-semibold px-4 py-1.5 rounded-full">
                <Info size={14} className="text-forest-600" />
                About FinanceOS
              </div>

              <div className="font-serif text-3xl sm:text-4xl text-ink font-bold tracking-tight leading-tight">
                Designed to give you full sovereignty over your personal wealth.
              </div>

              <div className="text-ink-muted text-base leading-relaxed">
                FinanceOS was engineered with a clear mission: eliminate financial anxiety by providing a private, real-time operating system that turns complex cash flow into simple, actionable visual clarity.
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-forest-50 text-forest-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={14} />
                  </div>
                  <div>
                    <div className="font-medium text-ink text-sm">Privacy-First Architecture</div>
                    <div className="text-xs text-ink-muted mt-0.5">Your financial data remains strictly yours with bcrypt hashing and isolated user sessions.</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-forest-50 text-forest-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={14} />
                  </div>
                  <div>
                    <div className="font-medium text-ink text-sm">Proactive AI Insight Engine</div>
                    <div className="text-xs text-ink-muted mt-0.5">Automated rule evaluation warns you of approaching budget limits before you overspend.</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-forest-50 text-forest-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={14} />
                  </div>
                  <div>
                    <div className="font-medium text-ink text-sm">Unified Financial Planning</div>
                    <div className="text-xs text-ink-muted mt-0.5">Consolidate monthly category limits and long-term milestone goals in one beautiful layout.</div>
                  </div>
                </div>
              </div>
            </div>

            {/* About Right Card */}
            <div className="bg-cream p-8 rounded-3xl border border-ink/[0.08] shadow-lg space-y-6">
              <div className="flex items-center gap-3 border-b border-ink/[0.06] pb-4">
                <div className="h-10 w-10 rounded-xl bg-forest-500 text-cream-50 flex items-center justify-center font-bold">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <div className="font-serif text-lg font-bold text-ink">Why Choose FinanceOS?</div>
                  <div className="text-xs text-ink-muted">Modern design meets high-performance security</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-4 rounded-2xl bg-white border border-ink/[0.06]">
                  <div className="font-serif text-3xl font-bold text-forest-600">100%</div>
                  <div className="text-xs text-ink-muted font-medium mt-1">Private & Encrypted</div>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-ink/[0.06]">
                  <div className="font-serif text-3xl font-bold text-forest-600">Real-Time</div>
                  <div className="text-xs text-ink-muted font-medium mt-1">AI Insights & Alerts</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-forest-50 border border-forest-100 text-xs text-forest-700 leading-relaxed font-medium">
                "FinanceOS transforms traditional spreadsheets into an effortless, real-time operating system that keeps your finances organized on autopilot."
              </div>
            </div>
          </div>
        </div>
      </div>



      {/* Neat Compact Premium Footer */}
      <div className="bg-forest-600 text-cream-100 border-t border-forest-400/20 pt-10 pb-6 text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-6 border-b border-cream-50/10">
            {/* Column 1 & 2: Brand Info */}
            <div className="lg:col-span-2 space-y-3">
              <Link href="/" className="font-serif text-xl font-bold tracking-tight text-cream-50 flex items-center gap-2">
                <span className="h-7 w-7 rounded-lg bg-cream-50 text-forest-600 flex items-center justify-center font-serif text-base font-bold">F</span>
                FinanceOS
              </Link>
              <div className="text-cream-100/70 text-xs leading-relaxed max-w-xs">
                The intelligent, private financial operating system designed for effortless clarity, smart category budgeting, and real-time AI insights.
              </div>
              <div className="inline-flex items-center gap-2 text-[11px] text-cream-100/80 bg-cream-50/10 px-3 py-1 rounded-full border border-cream-50/10">
                <Lock size={12} className="text-amber-300" />
                100% Private & Encrypted Local Storage
              </div>
            </div>

            {/* Column 3: Product Nav Links */}
            <div className="space-y-2">
              <div className="font-serif text-xs font-semibold text-cream-50 tracking-wider uppercase">Navigation</div>
              <div className="space-y-1.5 text-xs text-cream-100/75 font-medium">
                <div>
                  <Link href="/" className="hover:text-cream-50 transition-colors">
                    Home
                  </Link>
                </div>
                <div>
                  <Link href="/features" className="hover:text-cream-50 transition-colors">
                    Features
                  </Link>
                </div>
                <div>
                  <a href="/#how-it-works" className="hover:text-cream-50 transition-colors">
                    How It Works
                  </a>
                </div>
                <div>
                  <Link href="/about" className="hover:text-cream-50 transition-colors">
                    About
                  </Link>
                </div>
              </div>
            </div>

            {/* Column 4: Account */}
            <div className="space-y-2">
              <div className="font-serif text-xs font-semibold text-cream-50 tracking-wider uppercase">Access</div>
              <div className="space-y-1.5 text-xs text-cream-100/75 font-medium">
                <div>
                  <Link href="/signup" className="hover:text-cream-50 transition-colors">
                    Create Account
                  </Link>
                </div>
                <div>
                  <Link href="/login" className="hover:text-cream-50 transition-colors">
                    Sign In
                  </Link>
                </div>
                <div>
                  <Link href="/dashboard" className="hover:text-cream-50 transition-colors">
                    Main Dashboard
                  </Link>
                </div>
              </div>
            </div>

            {/* Column 5: Platform & Security */}
            <div className="space-y-2">
              <div className="font-serif text-xs font-semibold text-cream-50 tracking-wider uppercase">Security & Tech</div>
              <div className="space-y-1.5 text-xs text-cream-100/75 font-medium">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-forest-300" /> Personal DB Isolation
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-forest-300" /> Bcrypt Password Hashing
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-forest-300" /> JWT Session Cookies
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-forest-300" /> Next.js 14 Architecture
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-cream-100/60 font-medium">
            <div>© {new Date().getFullYear()} FinanceOS. All rights reserved.</div>
            <div className="flex items-center gap-6">
              <a href="#home" className="hover:text-cream-50 transition-colors">
                Privacy Policy
              </a>
              <a href="#home" className="hover:text-cream-50 transition-colors">
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
