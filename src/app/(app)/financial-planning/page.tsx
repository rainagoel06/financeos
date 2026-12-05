"use client";
import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2, AlertTriangle, CheckCircle2, Target, PlusCircle } from "lucide-react";
import { Button, Card } from "@/components/ui";
import BudgetModal from "@/components/BudgetModal";
import GoalModal from "@/components/GoalModal";
import ContributeModal from "@/components/ContributeModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import { apiFetch } from "@/lib/api-client";
import { formatCurrency, formatDate, cn } from "@/lib/utils";

export default function FinancialPlanningPage() {
  const [currency, setCurrency] = useState("USD");
  const [budgets, setBudgets] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state for Budgets
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<any | null>(null);
  const [deletingBudget, setDeletingBudget] = useState<any | null>(null);

  // Modals state for Goals
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any | null>(null);
  const [contributingGoal, setContributingGoal] = useState<any | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<any | null>(null);

  const [deleteLoading, setDeleteLoading] = useState(false);

  const load = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const [b, g, c, me] = await Promise.all([
        apiFetch<{ budgets: any[] }>("/api/budgets"),
        apiFetch<{ goals: any[] }>("/api/goals"),
        apiFetch<{ categories: any[] }>("/api/categories"),
        apiFetch<{ user: any }>("/api/auth/me"),
      ]);
      setBudgets(b.budgets);
      setGoals(g.goals);
      setCategories(c.categories.filter((cat: any) => cat.type === "expense"));
      setCurrency(me.user?.currency || "USD");
    } catch (err) {
      console.error("Failed to load financial planning data:", err);
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  useEffect(() => {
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
      clearInterval(interval);
      window.removeEventListener("financeos:data-updated", handleDataUpdate);
      window.removeEventListener("focus", handleDataUpdate);
      if (bc) bc.close();
    };
  }, [load]);

  const availableCategories = categories.filter((c) => !budgets.some((b) => b.categoryId === c.id));

  async function confirmDeleteBudget() {
    if (!deletingBudget) return;
    setDeleteLoading(true);
    await apiFetch(`/api/budgets/${deletingBudget.id}`, { method: "DELETE" });
    setDeletingBudget(null);
    setDeleteLoading(false);
    load();
  }

  async function confirmDeleteGoal() {
    if (!deletingGoal) return;
    setDeleteLoading(true);
    await apiFetch(`/api/goals/${deletingGoal.id}`, { method: "DELETE" });
    setDeletingGoal(null);
    setDeleteLoading(false);
    load();
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-serif text-3xl text-ink">Financial Planning</h1>
        <p className="text-ink-muted text-sm mt-1">Manage your monthly spending budgets and long-term savings goals in one place.</p>
      </div>

      {/* SECTION 1: BUDGETS */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-ink/[0.06]">
          <div>
            <h2 className="font-serif text-2xl text-ink">Budgets</h2>
            <p className="text-ink-muted text-xs mt-0.5">Set monthly limits per category and get alerted before you overspend.</p>
          </div>
          <Button
            onClick={() => { setEditingBudget(null); setBudgetModalOpen(true); }}
            disabled={availableCategories.length === 0 && budgets.length > 0}
            className="bg-forest-700 hover:bg-forest-800 text-white rounded-full px-4 py-2 text-xs font-semibold"
          >
            <Plus size={16} /> New budget
          </Button>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => <div key={i} className="h-44 card animate-pulse" />)}
          </div>
        ) : budgets.length === 0 ? (
          <Card className="text-center py-10">
            <p className="text-ink-muted text-sm mb-3">You haven't set any budgets yet.</p>
            <Button onClick={() => { setEditingBudget(null); setBudgetModalOpen(true); }} className="mx-auto">
              <Plus size={16} /> Create your first budget
            </Button>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {budgets.map((b) => {
              const over = b.percent >= 100;
              const nearLimit = b.percent >= b.alertAt;
              return (
                <Card key={b.id} className="animate-fadeUp p-5 flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: b.category.color }} />
                        <p className="font-medium text-ink text-base">{b.category.name}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => { setEditingBudget(b); setBudgetModalOpen(true); }}
                          className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-ink/5 transition-colors"
                          aria-label="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => setDeletingBudget(b)}
                          className="p-1.5 rounded-lg text-ink-muted hover:text-burgundy-500 hover:bg-burgundy-50 transition-colors"
                          aria-label="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <p className="text-2xl font-serif text-ink font-bold mb-0.5">{formatCurrency(b.spent, currency)}</p>
                    <p className="text-xs text-ink-muted mb-3">of {formatCurrency(b.limit, currency)} limit</p>

                    <div className="progress-track h-2 mb-3 bg-ink/[0.08] rounded-full overflow-hidden">
                      <div
                        className="progress-fill h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, b.percent)}%`,
                          backgroundColor: over ? "#6E2036" : nearLimit ? "#8C2C48" : "#1C3A2E",
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-medium text-ink-muted">{b.percent.toFixed(0)}% used</span>
                    {nearLimit || over ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-burgundy-50 text-burgundy-600 border border-burgundy-100">
                        <AlertTriangle size={12} /> {over ? "Exceeded limit" : "Near limit"}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-forest-50 text-forest-600 border border-forest-100">
                        <CheckCircle2 size={12} /> On track
                      </span>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: SAVINGS GOALS */}
      <section className="space-y-4 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-ink/[0.06]">
          <div>
            <h2 className="font-serif text-2xl text-ink">Savings goals</h2>
            <p className="text-ink-muted text-xs mt-0.5">Track progress toward what matters.</p>
          </div>
          <Button
            onClick={() => { setEditingGoal(null); setGoalModalOpen(true); }}
            className="bg-forest-700 hover:bg-forest-800 text-white rounded-full px-4 py-2 text-xs font-semibold"
          >
            <Plus size={16} /> New goal
          </Button>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => <div key={i} className="h-48 card animate-pulse" />)}
          </div>
        ) : goals.length === 0 ? (
          <Card className="text-center py-10">
            <Target className="mx-auto text-ink-muted mb-2" size={28} />
            <p className="text-ink-muted text-sm mb-3">You don't have any savings goals yet.</p>
            <Button onClick={() => { setEditingGoal(null); setGoalModalOpen(true); }} className="mx-auto">
              <Plus size={16} /> Create your first goal
            </Button>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {goals.map((g) => {
              const pct = Math.min(100, (g.savedAmount / g.targetAmount) * 100);
              return (
                <Card key={g.id} className="animate-fadeUp p-5 flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-9 w-9 rounded-full flex items-center justify-center text-white shrink-0 shadow-xs"
                          style={{ backgroundColor: g.color || "#6E2036" }}
                        >
                          <Target size={16} />
                        </span>
                        <div>
                          <p className="font-medium text-ink text-base">{g.name}</p>
                          {g.targetDate && <p className="text-[11px] text-ink-muted">Target {formatDate(g.targetDate)}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => { setEditingGoal(g); setGoalModalOpen(true); }}
                          className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-ink/5 transition-colors"
                          aria-label="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => setDeletingGoal(g)}
                          className="p-1.5 rounded-lg text-ink-muted hover:text-burgundy-500 hover:bg-burgundy-50 transition-colors"
                          aria-label="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <p className="text-2xl font-serif text-ink font-bold mb-0.5">{formatCurrency(g.savedAmount, currency)}</p>
                    <p className="text-xs text-ink-muted mb-3">of {formatCurrency(g.targetAmount, currency)} goal</p>

                    <div className="progress-track h-2 mb-2 bg-ink/[0.08] rounded-full overflow-hidden">
                      <div
                        className="progress-fill h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: g.color || "#1C3A2E" }}
                      />
                    </div>

                    <p className="text-xs text-ink-muted mb-4">{pct.toFixed(0)}% funded</p>
                  </div>

                  <button
                    onClick={() => setContributingGoal(g)}
                    className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-ink hover:text-forest-700 bg-white hover:bg-cream-50 py-2 px-3 rounded-full border border-ink/15 shadow-2xs transition-all"
                  >
                    <PlusCircle size={14} /> Update savings
                  </button>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* MODALS */}
      <BudgetModal
        open={budgetModalOpen}
        onClose={() => setBudgetModalOpen(false)}
        onSaved={load}
        categories={categories}
        editing={editingBudget}
      />

      <GoalModal
        open={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        onSaved={load}
        editing={editingGoal}
      />

      <ContributeModal
        open={!!contributingGoal}
        onClose={() => setContributingGoal(null)}
        onSaved={load}
        goal={contributingGoal}
        currency={currency}
      />

      <ConfirmDialog
        open={!!deletingBudget}
        onCancel={() => setDeletingBudget(null)}
        onConfirm={confirmDeleteBudget}
        loading={deleteLoading}
        title="Delete Budget"
        body={`Are you sure you want to delete the budget for ${deletingBudget?.category?.name || "this category"}?`}
      />

      <ConfirmDialog
        open={!!deletingGoal}
        onCancel={() => setDeletingGoal(null)}
        onConfirm={confirmDeleteGoal}
        loading={deleteLoading}
        title="Delete Goal"
        body={`Are you sure you want to delete the goal "${deletingGoal?.name}"?`}
      />
    </div>
  );
}
