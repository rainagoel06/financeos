"use client";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button, Input, Label, FormError } from "@/components/ui";
import { apiFetch, ApiError } from "@/lib/api-client";

const COLORS = ["#6E2036", "#1C3A2E", "#8C2C48", "#2F5745", "#B8A88A", "#241F1B"];

export default function GoalModal({
  open,
  onClose,
  onSaved,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  editing?: any | null;
}) {
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [savedAmount, setSavedAmount] = useState("0");
  const [targetDate, setTargetDate] = useState("");
  const [color, setColor] = useState(COLORS[0]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setName(editing?.name || "");
      setTargetAmount(editing ? String(editing.targetAmount) : "");
      setSavedAmount(editing ? String(editing.savedAmount) : "0");
      setTargetDate(editing?.targetDate ? new Date(editing.targetDate).toISOString().slice(0, 10) : "");
      setColor(editing?.color || COLORS[0]);
      setError(null);
    }
  }, [open, editing]);

  if (!open) return null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const target = parseFloat(targetAmount);
    if (!target || target <= 0) {
      setError("Enter a target amount greater than zero");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        name,
        targetAmount: target,
        savedAmount: parseFloat(savedAmount) || 0,
        targetDate: targetDate || null,
        color,
      };
      if (editing) {
        await apiFetch(`/api/goals/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await apiFetch("/api/goals", { method: "POST", body: JSON.stringify(payload) });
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
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-xl text-ink">{editing ? "Edit goal" : "New savings goal"}</h2>
          <button onClick={onClose} className="text-ink-muted hover:text-ink p-1 rounded-lg hover:bg-ink/5" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <FormError>{error}</FormError>
          <div>
            <Label htmlFor="name">Goal name</Label>
            <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Emergency fund" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="target">Target amount</Label>
              <Input id="target" type="number" step="0.01" min="0.01" required value={targetAmount} onChange={(e) => setTargetAmount(e.target.value)} placeholder="0.00" />
            </div>
            <div>
              <Label htmlFor="saved">Already saved</Label>
              <Input id="saved" type="number" step="0.01" min="0" value={savedAmount} onChange={(e) => setSavedAmount(e.target.value)} placeholder="0.00" />
            </div>
          </div>
          <div>
            <Label htmlFor="targetDate">Target date (optional)</Label>
            <Input id="targetDate" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
          </div>
          <div>
            <Label>Color</Label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-8 w-8 rounded-full border-2 transition-transform ${color === c ? "border-ink scale-110" : "border-transparent"}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Choose color ${c}`}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" loading={loading}>{editing ? "Save changes" : "Create goal"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
