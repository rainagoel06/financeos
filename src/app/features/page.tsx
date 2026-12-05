import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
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

export default async function FeaturesPage() {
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
            <Link href="/" className="hover:text-forest-600 transition-colors">
              Home
            </Link>
            <Link
              href="/features"
              className="text-forest-600 font-semibold relative py-1 after:content-[''] after:absolute after:-bottom-1.5 after:left-0 after:right-0 after:h-[2px] after:bg-forest-600 after:rounded-full"
            >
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

      {/* Features Content */}
      <div className="py-16 sm:py-24 bg-white flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold text-forest-500 uppercase tracking-widest">Core Capabilities</span>
            <div className="font-serif text-4xl sm:text-5xl text-ink font-semibold mt-2">
              Built for clarity, speed, and real-time control.
            </div>
            <div className="text-ink-muted text-base sm:text-lg mt-3">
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

          {/* Bottom Action */}
          <div className="mt-16 text-center">
            <Link
              href={user ? "/dashboard" : "/signup"}
              className="inline-flex items-center gap-2 bg-forest-500 text-cream-50 hover:bg-forest-600 px-8 py-3.5 rounded-full text-base font-medium transition-all shadow-md hover:shadow-lg active:scale-95"
            >
              {user ? "Go to your dashboard" : "Get started with FinanceOS"} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-forest-600 text-cream-100 border-t border-forest-400/20 pt-10 pb-6 text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-cream-100/60 font-medium">
            <div>© {new Date().getFullYear()} FinanceOS. All rights reserved.</div>
            <div className="flex items-center gap-6">
              <Link href="/" className="hover:text-cream-50 transition-colors">
                Home
              </Link>
              <Link href="/about" className="hover:text-cream-50 transition-colors">
                About
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
