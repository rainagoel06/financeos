import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import {
  Check,
  ArrowRight,
  ShieldCheck,
  Info,
  Lock,
} from "lucide-react";

export default async function AboutPage() {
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
            <Link href="/features" className="hover:text-forest-600 transition-colors">
              Features
            </Link>
            <a href="/#how-it-works" className="hover:text-forest-600 transition-colors">
              How It Works
            </a>
            <Link
              href="/about"
              className="text-forest-600 font-semibold relative py-1 after:content-[''] after:absolute after:-bottom-1.5 after:left-0 after:right-0 after:h-[2px] after:bg-forest-600 after:rounded-full"
            >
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

      {/* About Content */}
      <div className="py-16 sm:py-24 bg-white flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 bg-forest-50 border border-forest-100 text-forest-600 text-xs font-semibold px-4 py-1.5 rounded-full">
                <Info size={14} className="text-forest-600" />
                About FinanceOS
              </div>

              <div className="font-serif text-4xl sm:text-5xl text-ink font-bold tracking-tight leading-tight">
                Designed to give you full sovereignty over your personal wealth.
              </div>

              <div className="text-ink-muted text-base sm:text-lg leading-relaxed">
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

              <div className="pt-4">
                <Link
                  href={user ? "/dashboard" : "/signup"}
                  className="inline-flex items-center gap-2 bg-forest-500 text-cream-50 hover:bg-forest-600 px-7 py-3 rounded-full text-sm font-medium transition-all shadow-sm active:scale-95"
                >
                  {user ? "View your dashboard" : "Create an account"} <ArrowRight size={15} />
                </Link>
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

      {/* Footer */}
      <div className="bg-forest-600 text-cream-100 border-t border-forest-400/20 pt-10 pb-6 text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-cream-100/60 font-medium">
            <div>© {new Date().getFullYear()} FinanceOS. All rights reserved.</div>
            <div className="flex items-center gap-6">
              <Link href="/" className="hover:text-cream-50 transition-colors">
                Home
              </Link>
              <Link href="/features" className="hover:text-cream-50 transition-colors">
                Features
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
