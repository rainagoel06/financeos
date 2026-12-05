"use client";
import { useEffect, useState, useCallback } from "react";
import { Plus, Search, Pencil, Trash2, Camera, ChevronDown } from "lucide-react";
import { Button, Input, Select, Card } from "@/components/ui";
import TransactionModal from "@/components/TransactionModal";
import ReceiptUploadModal from "@/components/ReceiptUploadModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import { apiFetch } from "@/lib/api-client";
import { formatCurrency, formatDate, cn } from "@/lib/utils";

export default function TransactionsPage() {
  const [currency, setCurrency] = useState("USD");
  const [transactions, setTransactions] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showAllTransactions, setShowAllTransactions] = useState(false);

  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [categoryId, setCategoryId] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [receiptScanOpen, setReceiptScanOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [deleting, setDeleting] = useState<any | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const load = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const params = new URLSearchParams({ pageSize: "200" });
      if (search) params.set("search", search);
      if (type !== "all") params.set("type", type);
      if (categoryId !== "all") params.set("categoryId", categoryId);
      const res = await apiFetch<any>(`/api/transactions?${params.toString()}`);
      setTransactions(res.transactions);
      setTotal(res.total);
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [search, type, categoryId]);

  useEffect(() => {
    apiFetch<{ user: any }>("/api/auth/me").then((r) => setCurrency(r.user?.currency || "USD"));
    apiFetch<{ categories: any[] }>("/api/categories").then((r) => setCategories(r.categories));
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



  async function confirmDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    await apiFetch(`/api/transactions/${deleting.id}`, { method: "DELETE" });
    setDeleting(null);
    setDeleteLoading(false);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-ink">Transactions</h1>
          <p className="text-ink-muted text-sm mt-1">{total} total transaction{total === 1 ? "" : "s"}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            onClick={() => setReceiptScanOpen(true)}
            className="border-forest-200 text-forest-700 hover:bg-forest-50"
          >
            <Camera size={16} /> Scan picture / receipt
          </Button>
          <Button onClick={() => { setEditing(null); setModalOpen(true); }}>
            <Plus size={16} /> Add transaction
          </Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="grid sm:grid-cols-[1fr_auto_auto] gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
            <Input placeholder="Search descriptions…" className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={type} onChange={(e) => setType(e.target.value)} className="sm:w-40">
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </Select>
          <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="sm:w-48">
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-ink-muted">Loading…</div>
        ) : transactions.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-ink-muted mb-4">No transactions match your filters.</p>
            <Button variant="secondary" onClick={() => { setEditing(null); setModalOpen(true); }}>
              <Plus size={16} /> Add your first transaction
            </Button>
          </div>
        ) : (
          <div>
            {/* Top 10 Most Recent Transactions */}
            <div className="divide-y divide-ink/[0.06]">
              {transactions.slice(0, 10).map((t) => (
                <div key={t.id} className="flex items-center justify-between px-5 py-3.5 group hover:bg-cream-50/60 transition-colors">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="h-10 w-10 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold text-white"
                      style={{ backgroundColor: t.category?.color || "#6B6155" }}
                    >
                      {(t.category?.name || "?")[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{t.description}</p>
                      <p className="text-xs text-ink-muted">{t.category?.name || "Uncategorized"} · {formatDate(t.date)}</p>
                      {t.note && <p className="text-xs text-ink-muted/70 truncate mt-0.5">{t.note}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <p className={cn("text-sm font-medium w-24 text-right", t.type === "income" ? "text-forest-500" : "text-burgundy-500")}>
                      {t.type === "income" ? "+" : "−"}{formatCurrency(t.amount, currency)}
                    </p>
                    <button
                      onClick={() => { setEditing(t); setModalOpen(true); }}
                      className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-ink/5 opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Edit"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => setDeleting(t)}
                      className="p-2 rounded-lg text-ink-muted hover:text-burgundy-500 hover:bg-burgundy-50 opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Remaining Transactions Collapsible under View All */}
            {transactions.length > 10 && (
              <div className="p-4 border-t border-ink/[0.06] bg-cream-50/40">
                <button
                  type="button"
                  onClick={() => setShowAllTransactions(!showAllTransactions)}
                  className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-forest-700 hover:text-forest-800 bg-white hover:bg-forest-50/70 py-3 px-4 rounded-xl border border-forest-200 transition-all shadow-xs"
                >
                  <span>
                    {showAllTransactions
                      ? "Hide older transactions"
                      : `View all (${transactions.length - 10} older transactions)`}
                  </span>
                  <ChevronDown size={15} className={cn("transition-transform duration-200", showAllTransactions && "rotate-180")} />
                </button>

                {showAllTransactions && (
                  <div className="mt-3 divide-y divide-ink/[0.06] bg-white rounded-2xl border border-ink/[0.08] shadow-xs animate-fadeUp">
                    {transactions.slice(10).map((t) => (
                      <div key={t.id} className="flex items-center justify-between px-5 py-3.5 group hover:bg-cream-50/60 transition-colors">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className="h-10 w-10 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold text-white"
                            style={{ backgroundColor: t.category?.color || "#6B6155" }}
                          >
                            {(t.category?.name || "?")[0]}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-ink truncate">{t.description}</p>
                            <p className="text-xs text-ink-muted">{t.category?.name || "Uncategorized"} · {formatDate(t.date)}</p>
                            {t.note && <p className="text-xs text-ink-muted/70 truncate mt-0.5">{t.note}</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <p className={cn("text-sm font-medium w-24 text-right", t.type === "income" ? "text-forest-500" : "text-burgundy-500")}>
                            {t.type === "income" ? "+" : "−"}{formatCurrency(t.amount, currency)}
                          </p>
                          <button
                            onClick={() => { setEditing(t); setModalOpen(true); }}
                            className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-ink/5 opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label="Edit"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            onClick={() => setDeleting(t)}
                            className="p-2 rounded-lg text-ink-muted hover:text-burgundy-500 hover:bg-burgundy-50 opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label="Delete"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Card>

      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={load}
        categories={categories}
        editing={editing}
        onScanClick={() => setReceiptScanOpen(true)}
      />
      <ReceiptUploadModal
        open={receiptScanOpen}
        onClose={() => setReceiptScanOpen(false)}
        onSaved={() => {
          setCategoryId("all");
          setType("all");
          load(false);
        }}
        categories={categories}
        currency={currency}
      />
      <ConfirmDialog
        open={!!deleting}
        title="Delete transaction?"
        body={`This will permanently remove "${deleting?.description}".`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
        loading={deleteLoading}
      />
    </div>
  );
}
