"use client";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button, Input, Label, Select, Textarea, FormError } from "@/components/ui";
import { apiFetch, ApiError } from "@/lib/api-client";

type Category = { id: string; name: string; type: string; color: string };

export default function TransactionModal({
  open,
  onClose,
  onSaved,
  categories,
  editing,
  onScanClick,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  categories: Category[];
  editing?: any | null;
  onScanClick?: () => void;
}) {
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [note, setNote] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (editing) {
        setType(editing.type);
        setAmount(String(editing.amount));
        setDescription(editing.description);
        setNote(editing.note || "");
        setCategoryId(editing.categoryId || "");
        setDate(new Date(editing.date).toISOString().slice(0, 10));
      } else {
        setType("expense");
        setAmount("");
        setDescription("");
        setNote("");
        setCategoryId("");
        setDate(new Date().toISOString().slice(0, 10));
      }
      setError(null);
    }
  }, [open, editing]);

  if (!open) return null;

  const filteredCategories = categories.filter((c) => c.type === type);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError("Enter a valid amount greater than zero");
      return;
    }
    setLoading(true);
    try {
      const payload = { type, amount: parsedAmount, description, note: note || null, categoryId: categoryId || null, date };
      if (editing) {
        await apiFetch(`/api/transactions/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await apiFetch("/api/transactions", { method: "POST", body: JSON.stringify(payload) });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/30 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md p-6 animate-popIn max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl text-ink">{editing ? "Edit transaction" : "New transaction"}</h2>
          <button onClick={onClose} className="text-ink-muted hover:text-ink p-1 rounded-lg hover:bg-ink/5" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {!editing && onScanClick && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onScanClick();
            }}
            className="w-full mb-4 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-forest-50 hover:bg-forest-100/70 border border-forest-100 text-xs font-semibold text-forest-700 transition-all shadow-2xs"
          >
            <span>📷 Scan picture of receipt/income to auto-fill</span>
          </button>
        )}
        <form onSubmit={onSubmit} className="space-y-4">
          <FormError>{error}</FormError>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => { setType("expense"); setCategoryId(""); }}
              className={`py-2.5 rounded-xl text-sm font-medium border transition-colors ${type === "expense" ? "bg-burgundy-500 text-white border-burgundy-500" : "border-ink/12 text-ink-muted"}`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => { setType("income"); setCategoryId(""); }}
              className={`py-2.5 rounded-xl text-sm font-medium border transition-colors ${type === "income" ? "bg-forest-500 text-white border-forest-500" : "border-ink/12 text-ink-muted"}`}
            >
              Income
            </button>
          </div>
          <div>
            <Label htmlFor="amount">Amount</Label>
            <Input id="amount" type="number" step="0.01" min="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Input id="description" required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Whole Foods groceries" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="category">Category</Label>
              <Select id="category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">Uncategorized</option>
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div>
            <Label htmlFor="note">Note (optional)</Label>
            <Textarea id="note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Any extra detail" />
          </div>
          <div className="flex gap-3 pt-1">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" loading={loading}>{editing ? "Save changes" : "Add transaction"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
