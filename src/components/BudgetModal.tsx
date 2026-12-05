"use client";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button, Input, Label, Select, FormError } from "@/components/ui";
import { apiFetch, ApiError } from "@/lib/api-client";

export default function BudgetModal({
  open,
  onClose,
  onSaved,
  categories,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  categories: { id: string; name: string }[];
  editing?: any | null;
}) {
  const [categoryId, setCategoryId] = useState("");
  const [limit, setLimit] = useState("");
  const [alertAt, setAlertAt] = useState("80");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setCategoryId(editing?.categoryId || categories[0]?.id || "");
      setLimit(editing ? String(editing.limit) : "");
      setAlertAt(editing ? String(editing.alertAt) : "80");
      setError(null);
    }
  }, [open, editing, categories]);

  if (!open) return null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsedLimit = parseFloat(limit);
    if (!parsedLimit || parsedLimit <= 0) {
      setError("Enter a spending limit greater than zero");
      return;
    }
    setLoading(true);
    try {
      if (editing) {
        await apiFetch(`/api/budgets/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify({ limit: parsedLimit, alertAt: Number(alertAt) }),
        });
      } else {
        await apiFetch("/api/budgets", {
          method: "POST",
          body: JSON.stringify({ categoryId, limit: parsedLimit, alertAt: Number(alertAt) }),
        });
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
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md p-6 animate-popIn">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-xl text-ink">{editing ? "Edit budget" : "New budget"}</h2>
          <button onClick={onClose} className="text-ink-muted hover:text-ink p-1 rounded-lg hover:bg-ink/5" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <FormError>{error}</FormError>
          <div>
            <Label htmlFor="category">Category</Label>
            <Select id="category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} disabled={!!editing}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="limit">Monthly limit</Label>
            <Input id="limit" type="number" step="0.01" min="0.01" required value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="0.00" />
          </div>
          <div>
            <Label htmlFor="alertAt">Alert me at (% of limit)</Label>
            <Input id="alertAt" type="number" min="1" max="100" required value={alertAt} onChange={(e) => setAlertAt(e.target.value)} />
          </div>
          <div className="flex gap-3 pt-1">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" loading={loading}>{editing ? "Save changes" : "Create budget"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
