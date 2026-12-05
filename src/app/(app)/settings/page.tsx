"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Palette, Tag, Trash2, Plus, AlertOctagon, Calendar } from "lucide-react";
import { Button, Input, Label, Select, FormError, FormSuccess, Card } from "@/components/ui";
import ConfirmDialog from "@/components/ConfirmDialog";
import { apiFetch, ApiError } from "@/lib/api-client";

const CURRENCIES = ["USD", "EUR", "GBP", "INR", "CAD", "AUD", "JPY"];
const CATEGORY_COLORS = ["#1C3A2E", "#6E2036", "#8C2C48", "#2F5745", "#B8A88A", "#241F1B", "#571929", "#3F121E"];

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);

  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [incomeGoal, setIncomeGoal] = useState("");
  const [profileMsg, setProfileMsg] = useState<{ ok?: string; err?: string }>({});
  const [profileLoading, setProfileLoading] = useState(false);

  const [recurringEnabled, setRecurringEnabled] = useState(false);
  const [recurringAmount, setRecurringAmount] = useState("");
  const [recurringDay, setRecurringDay] = useState("1");
  const [recurringDesc, setRecurringDesc] = useState("Monthly Salary");
  const [recurringMsg, setRecurringMsg] = useState<{ ok?: string; err?: string }>({});
  const [recurringLoading, setRecurringLoading] = useState(false);

  const [verifyMsg, setVerifyMsg] = useState<{ ok?: string; err?: string }>({});
  const [verifyLoading, setVerifyLoading] = useState(false);

  const [newCatName, setNewCatName] = useState("");
  const [newCatType, setNewCatType] = useState<"income" | "expense">("expense");
  const [newCatColor, setNewCatColor] = useState(CATEGORY_COLORS[0]);
  const [catError, setCatError] = useState<string | null>(null);
  const [deletingCat, setDeletingCat] = useState<any | null>(null);

  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function load() {
    const [me, cats] = await Promise.all([
      apiFetch<{ user: any }>("/api/auth/me"),
      apiFetch<{ categories: any[] }>("/api/categories"),
    ]);
    setUser(me.user);
    setName(me.user.name);
    setCurrency(me.user.currency);
    setIncomeGoal(me.user.monthlyIncomeGoal ? String(me.user.monthlyIncomeGoal) : "");
    
    setRecurringEnabled(me.user.recurringIncomeEnabled ?? false);
    setRecurringAmount(me.user.recurringIncomeAmount ? String(me.user.recurringIncomeAmount) : "");
    setRecurringDay(me.user.recurringIncomeDay ? String(me.user.recurringIncomeDay) : "1");
    setRecurringDesc(me.user.recurringIncomeDesc || "Monthly Salary");

    setCategories(cats.categories);
  }

  useEffect(() => {
    load();
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileMsg({});
    setProfileLoading(true);
    try {
      await apiFetch("/api/profile", {
        method: "PUT",
        body: JSON.stringify({ name, currency, monthlyIncomeGoal: incomeGoal ? parseFloat(incomeGoal) : null }),
      });
      setProfileMsg({ ok: "Profile updated" });
      load();
    } catch (err) {
      setProfileMsg({ err: err instanceof ApiError ? err.message : "Something went wrong" });
    } finally {
      setProfileLoading(false);
    }
  }

  async function saveRecurringIncome(e: React.FormEvent) {
    e.preventDefault();
    setRecurringMsg({});
    setRecurringLoading(true);
    try {
      const amt = recurringAmount ? parseFloat(recurringAmount) : 0;
      const day = parseInt(recurringDay, 10);
      await apiFetch("/api/profile", {
        method: "PUT",
        body: JSON.stringify({
          name,
          currency,
          monthlyIncomeGoal: incomeGoal ? parseFloat(incomeGoal) : null,
          recurringIncomeEnabled: recurringEnabled,
          recurringIncomeAmount: amt > 0 ? amt : null,
          recurringIncomeDay: day >= 1 && day <= 31 ? day : 1,
          recurringIncomeDesc: recurringDesc || "Monthly Salary",
        }),
      });
      setRecurringMsg({ ok: "Automated recurring income saved. Income will post on the designated payday every month." });
      load();
    } catch (err) {
      setRecurringMsg({ err: err instanceof ApiError ? err.message : "Something went wrong" });
    } finally {
      setRecurringLoading(false);
    }
  }

  async function resendVerification() {
    setVerifyMsg({});
    setVerifyLoading(true);
    try {
      const res = await apiFetch<{ ok: boolean; devVerifyLink?: string }>("/api/auth/resend-verification", { method: "POST" });
      setVerifyMsg({ ok: res.devVerifyLink ? `Sent. Dev link: ${res.devVerifyLink}` : "Verification email sent" });
    } catch (err) {
      setVerifyMsg({ err: err instanceof ApiError ? err.message : "Something went wrong" });
    } finally {
      setVerifyLoading(false);
    }
  }

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    setCatError(null);
    try {
      await apiFetch("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name: newCatName, type: newCatType, color: newCatColor }),
      });
      setNewCatName("");
      load();
    } catch (err) {
      setCatError(err instanceof ApiError ? err.message : "Something went wrong");
    }
  }

  async function confirmDeleteCategory() {
    if (!deletingCat) return;
    await apiFetch(`/api/categories/${deletingCat.id}`, { method: "DELETE" });
    setDeletingCat(null);
    load();
  }

  async function deleteAccount() {
    setDeleteLoading(true);
    await apiFetch("/api/profile", { method: "DELETE" });
    router.push("/");
  }

  if (!user) return <div className="h-96 card animate-pulse" />;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-serif text-3xl text-ink">Settings</h1>
        <p className="text-ink-muted text-sm mt-1">Manage your profile, security, and categories.</p>
      </div>

      {!user.emailVerified && (
        <Card className="border border-burgundy-100 bg-burgundy-50 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Mail size={18} className="text-burgundy-500 shrink-0" />
            <div>
              <p className="text-sm font-medium text-ink">Your email isn't verified</p>
              {verifyMsg.ok ? <p className="text-xs text-forest-600 mt-1 break-all">{verifyMsg.ok}</p> : <p className="text-xs text-ink-muted">Verify to secure your account.</p>}
              {verifyMsg.err && <p className="text-xs text-burgundy-600 mt-1">{verifyMsg.err}</p>}
            </div>
          </div>
          <Button variant="secondary" onClick={resendVerification} loading={verifyLoading}>Resend email</Button>
        </Card>
      )}

      <Card>
        <div className="flex items-center gap-2 mb-5">
          <Palette size={16} className="text-forest-500" />
          <h2 className="font-serif text-lg text-ink">Profile</h2>
        </div>
        <form onSubmit={saveProfile} className="space-y-4">
          <FormError>{profileMsg.err}</FormError>
          <FormSuccess>{profileMsg.ok}</FormSuccess>
          <div>
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <Label>Email</Label>
            <Input value={user.email} disabled />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="currency">Currency</Label>
              <Select id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="incomeGoal">Monthly income goal</Label>
              <Input id="incomeGoal" type="number" step="0.01" value={incomeGoal} onChange={(e) => setIncomeGoal(e.target.value)} placeholder="Optional" />
            </div>
          </div>
          <Button type="submit" loading={profileLoading}>Save profile</Button>
        </form>
      </Card>

      <Card>
        <div className="flex items-center gap-2 mb-2">
          <Calendar size={16} className="text-forest-500" />
          <h2 className="font-serif text-lg text-ink">Automated Monthly Income</h2>
        </div>
        <p className="text-xs text-ink-muted mb-5">
          Set up recurring income (salary, monthly payout, etc.). Every month on your chosen payday, this amount will automatically post to your transactions, dashboard, and analytics.
        </p>

        <form onSubmit={saveRecurringIncome} className="space-y-4">
          <FormError>{recurringMsg.err}</FormError>
          <FormSuccess>{recurringMsg.ok}</FormSuccess>

          <div className="flex items-center gap-3 p-3.5 bg-forest-50/50 rounded-xl border border-forest-100">
            <input
              type="checkbox"
              id="recurringEnabled"
              checked={recurringEnabled}
              onChange={(e) => setRecurringEnabled(e.target.checked)}
              className="h-4 w-4 accent-forest-500 rounded cursor-pointer"
            />
            <label htmlFor="recurringEnabled" className="text-sm font-medium text-ink cursor-pointer select-none">
              Enable automated monthly income deposit
            </label>
          </div>

          {recurringEnabled && (
            <div className="space-y-4 pt-1 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="recurringAmount">Monthly Income Amount ({currency})</Label>
                  <Input
                    id="recurringAmount"
                    type="number"
                    step="0.01"
                    placeholder="e.g. 5000"
                    value={recurringAmount}
                    onChange={(e) => setRecurringAmount(e.target.value)}
                    required={recurringEnabled}
                  />
                </div>

                <div>
                  <Label htmlFor="recurringDay">Payday (Day of Month)</Label>
                  <Select
                    id="recurringDay"
                    value={recurringDay}
                    onChange={(e) => setRecurringDay(e.target.value)}
                  >
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        {d}
                        {d === 1 ? "st" : d === 2 ? "nd" : d === 3 ? "rd" : "th"} of every month
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="recurringDesc">Transaction Description</Label>
                <Input
                  id="recurringDesc"
                  placeholder="e.g. Monthly Salary"
                  value={recurringDesc}
                  onChange={(e) => setRecurringDesc(e.target.value)}
                  required={recurringEnabled}
                />
              </div>
            </div>
          )}

          <Button type="submit" loading={recurringLoading}>
            Save recurring income settings
          </Button>
        </form>
      </Card>

      <Card>
        <div className="flex items-center gap-2 mb-5">
          <Tag size={16} className="text-forest-500" />
          <h2 className="font-serif text-lg text-ink">Categories</h2>
        </div>
        <form onSubmit={addCategory} className="flex flex-wrap gap-2 mb-5">
          <FormError>{catError}</FormError>
          <Input placeholder="New category" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} className="flex-1 min-w-[140px]" required />
          <Select value={newCatType} onChange={(e) => setNewCatType(e.target.value as any)} className="w-32">
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </Select>
          <div className="flex gap-1.5 items-center">
            {CATEGORY_COLORS.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setNewCatColor(c)}
                className={`h-6 w-6 rounded-full border-2 ${newCatColor === c ? "border-ink" : "border-transparent"}`}
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
          <Button type="submit" variant="secondary"><Plus size={15} /> Add</Button>
        </form>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <span key={c.id} className="inline-flex items-center gap-2 rounded-full border border-ink/10 pl-3 pr-1.5 py-1 text-sm">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
              {c.name}
              <span className="text-[10px] uppercase text-ink-muted">{c.type}</span>
              <button onClick={() => setDeletingCat(c)} className="p-1 rounded-full hover:bg-burgundy-50 hover:text-burgundy-500 text-ink-muted" aria-label={`Delete ${c.name}`}>
                <Trash2 size={12} />
              </button>
            </span>
          ))}
        </div>
      </Card>

      <Card className="border border-burgundy-100">
        <div className="flex items-center gap-2 mb-3">
          <AlertOctagon size={16} className="text-burgundy-500" />
          <h2 className="font-serif text-lg text-ink">Danger zone</h2>
        </div>
        <p className="text-sm text-ink-muted mb-4">Deleting your account permanently removes all transactions, budgets, goals and notifications. This can't be undone.</p>
        <Button variant="danger" onClick={() => setDeleteAccountOpen(true)}>Delete account</Button>
      </Card>

      <ConfirmDialog
        open={!!deletingCat}
        title="Delete category?"
        body={`Transactions using "${deletingCat?.name}" will become uncategorized.`}
        onConfirm={confirmDeleteCategory}
        onCancel={() => setDeletingCat(null)}
      />
      <ConfirmDialog
        open={deleteAccountOpen}
        title="Delete your account?"
        body="This permanently deletes all of your FinanceOS data. This action cannot be undone."
        confirmLabel="Delete everything"
        onConfirm={deleteAccount}
        onCancel={() => setDeleteAccountOpen(false)}
        loading={deleteLoading}
      />
    </div>
  );
}
