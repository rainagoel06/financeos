import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <div className="flex-1 grid lg:grid-cols-2">
        <div className="hidden lg:flex flex-col justify-between bg-forest-500 text-cream-50 px-14 py-12 relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 60% 70%, white 1px, transparent 1px)",
              backgroundSize: "48px 48px, 64px 64px",
            }}
          />
          <Link href="/" className="relative font-serif text-2xl tracking-tight">
            FinanceOS
          </Link>
          <div className="relative space-y-6 max-w-sm">
            <p className="font-serif text-3xl leading-snug italic text-cream-100/95">
              &ldquo;A budget is telling your money where to go, instead of wondering where it went.&rdquo;
            </p>
            <div className="flex gap-6 pt-4 border-t border-cream-50/15">
              <div>
                <p className="text-2xl font-serif">12k+</p>
                <p className="text-sm text-cream-100/70">transactions tracked</p>
              </div>
              <div>
                <p className="text-2xl font-serif">98%</p>
                <p className="text-sm text-cream-100/70">on-budget months</p>
              </div>
            </div>
          </div>
          <p className="relative text-sm text-cream-100/60">
            Every account is private and stored on your own database.
          </p>
        </div>
        <div className="flex items-center justify-center px-6 py-16">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>
    </div>
  );
}
