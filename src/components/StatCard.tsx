import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

export default function StatCard({
  label,
  value,
  icon: Icon,
  tone = "default",
  sub,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: "default" | "positive" | "negative" | "accent";
  sub?: string;
}) {
  const toneStyles = {
    default: "bg-forest-500 text-cream-50",
    positive: "bg-forest-500 text-cream-50",
    negative: "bg-burgundy-500 text-cream-50",
    accent: "bg-ink text-cream-50",
  };
  return (
    <div className="card p-5 sm:p-6 animate-fadeUp">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-ink-muted mb-1.5">{label}</p>
          <p className="font-serif text-2xl sm:text-3xl text-ink tracking-tight">{value}</p>
          {sub && <p className="text-xs text-ink-muted mt-1.5">{sub}</p>}
        </div>
        <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center shrink-0", toneStyles[tone])}>
          <Icon size={18} strokeWidth={2} />
        </div>
      </div>
    </div>
  );
}
