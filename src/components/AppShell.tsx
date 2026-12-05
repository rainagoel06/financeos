"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  Target,
  BarChart3,
  Sparkles,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/api-client";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/financial-planning", label: "Financial Planning", icon: PiggyBank },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
];

type User = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  currency: string;
  avatarColor: string;
};

export default function AppShell({ user, children }: { user: User; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [bellOpen, setBellOpen] = useState(false);
  const [hasPing, setHasPing] = useState(false);

  useEffect(() => {
    let mounted = true;
    let prevUnread = 0;

    async function poll() {
      if (typeof document !== "undefined" && document.hidden) return;
      try {
        const res = await apiFetch<{ unreadCount: number }>("/api/notifications");
        if (mounted) {
          setUnread(res.unreadCount);
          if (res.unreadCount > prevUnread && prevUnread !== 0) {
            setHasPing(true);
            setTimeout(() => setHasPing(false), 3000);
          }
          prevUnread = res.unreadCount;
        }
      } catch {}
    }

    poll();
    const id = setInterval(poll, 6000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [pathname]);

  async function logout() {
    await apiFetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-ink/30 z-30 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <aside
        className={cn(
          "fixed lg:sticky top-0 h-screen w-64 bg-forest-500 text-cream-50 flex flex-col z-40 transition-transform duration-200 shrink-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex items-center justify-between px-6 py-6">
          <Link href="/dashboard" className="font-serif text-xl tracking-tight">
            FinanceOS
          </Link>
          <button className="lg:hidden text-cream-100/80" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 px-3 space-y-0.5">
          {NAV.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors relative",
                  active ? "bg-cream-50/10 text-cream-50" : "text-cream-100/70 hover:bg-cream-50/5 hover:text-cream-50"
                )}
              >
                <Icon size={17} strokeWidth={2} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-cream-50/10 space-y-1">
          <div className="flex items-center gap-3 px-2 py-2">
            <div
              className="h-9 w-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
              style={{ backgroundColor: user.avatarColor, color: "#F6F1E7" }}
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-cream-100/60 truncate">{user.email}</p>
            </div>
            <button onClick={logout} aria-label="Log out" className="text-cream-100/60 hover:text-cream-50 p-1.5 rounded-lg hover:bg-cream-50/10">
              <LogOut size={16} />
            </button>
          </div>
          <Link
            href="/settings"
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors relative",
              pathname === "/settings" ? "bg-cream-50/10 text-cream-50" : "text-cream-100/70 hover:bg-cream-50/5 hover:text-cream-50"
            )}
          >
            <Settings size={17} strokeWidth={2} />
            Settings
          </Link>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-cream/85 backdrop-blur border-b border-ink/[0.06] px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <button className="lg:hidden text-ink" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            {!user.emailVerified && (
              <Link
                href="/settings"
                className="hidden sm:block text-xs font-medium text-burgundy-500 bg-burgundy-50 border border-burgundy-100 rounded-full px-3 py-1.5 hover:bg-burgundy-100/60"
              >
                Verify your email
              </Link>
            )}
            <NotificationBellDropdown
              open={bellOpen}
              setOpen={setBellOpen}
              unread={unread}
              hasPing={hasPing}
              onRead={() => setUnread(0)}
            />
          </div>
        </header>
        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}

function NotificationBellDropdown({
  open,
  setOpen,
  unread,
  hasPing,
  onRead,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
  unread: number;
  hasPing: boolean;
  onRead: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<any[]>([]);

  const fetchNotifications = async () => {
    try {
      const res = await apiFetch<{ notifications: any[] }>("/api/notifications");
      setItems(res.notifications);
    } catch {}
  };

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [setOpen]);

  // Fetch notifications on open, and poll only while the dropdown is open
  useEffect(() => {
    if (!open) return;
    fetchNotifications();
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchNotifications();
    }, 5000);
    return () => clearInterval(interval);
  }, [open]);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next) {
      fetchNotifications();
    }
  }

  async function markAllRead() {
    await apiFetch("/api/notifications", { method: "PATCH", body: JSON.stringify({ markAllRead: true }) });
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    onRead();
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggle}
        aria-label="Notifications"
        className={cn(
          "relative p-2 rounded-full hover:bg-ink/5 text-ink transition-all focus-ring",
          hasPing && "animate-bounce"
        )}
      >
        <Bell size={19} />
        {unread > 0 && (
          <span className="absolute top-1 right-1 h-4 min-w-4 px-1 rounded-full bg-burgundy-500 text-cream-50 text-[9px] font-bold flex items-center justify-center border border-cream shadow-sm animate-pulse">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 card p-0 overflow-hidden animate-popIn origin-top-right z-30 shadow-xl border border-ink/10">
          <div className="flex items-center justify-between px-4 py-3 bg-cream-50/50 border-b border-ink/[0.06]">
            <div className="flex items-center gap-2">
              <p className="font-serif font-medium text-sm text-ink">Notifications</p>
              <span className="flex items-center gap-1 text-[10px] text-forest-600 bg-forest-50 font-medium px-2 py-0.5 rounded-full border border-forest-100">
                <span className="h-1.5 w-1.5 rounded-full bg-forest-500 animate-ping" /> Real-time
              </span>
            </div>
            {unread > 0 && (
              <button onClick={markAllRead} className="text-xs text-forest-500 font-medium hover:text-forest-600 transition-colors">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-ink/[0.05]">
            {items.length === 0 && (
              <div className="px-4 py-8 text-center">
                <Bell size={24} className="mx-auto text-ink-muted/50 mb-2" />
                <p className="text-sm text-ink-muted">You're all caught up.</p>
              </div>
            )}
            {items.map((n) => (
              <div key={n.id} className={cn("px-4 py-3 transition-colors", !n.read ? "bg-forest-50/40" : "hover:bg-cream-50/50")}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-ink">{n.title}</p>
                  {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-burgundy-500 shrink-0" />}
                </div>
                <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
