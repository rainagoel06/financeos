"use client";
import { useState } from "react";
import { X } from "lucide-react";
import { Button, Input, Label, FormError } from "@/components/ui";
import { apiFetch, ApiError } from "@/lib/api-client";

export default function ContributeModal({
  open,
  onClose,
  onSaved,
  goal,
  currency,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  goal: any | null;
  currency: string;
}) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!open || !goal) return null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const val = parseFloat(amount);
    if (!val || val === 0) {
      setError("Enter a non-zero amount");
      return;
    }
    setLoading(true);
    try {
      await apiFetch(`/api/goals/${goal.id}`, { method: "PUT", body: JSON.stringify({ contribute: val }) });
      setAmount("");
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
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-xs p-6 animate-popIn">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-lg text-ink">Update {goal.name}</h2>
          <button onClick={onClose} className="text-ink-muted hover:text-ink p-1 rounded-lg hover:bg-ink/5" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <FormError>{error}</FormError>
          <div>
            <Label htmlFor="amount">Amount (use a negative number to withdraw)</Label>
            <Input id="amount" type="number" step="0.01" autoFocus required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 100" />
          </div>
          <div className="flex gap-3 pt-1">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" loading={loading}>Update</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
