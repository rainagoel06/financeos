"use client";
import { useState, useRef } from "react";
import { X, Upload, Sparkles, CheckCircle2, AlertTriangle, Camera, ArrowRight, Info } from "lucide-react";
import { Button, Input, Label, Select, FormError } from "@/components/ui";
import { apiFetch, ApiError } from "@/lib/api-client";
import { scanReceiptImageDataUrl } from "@/lib/ocr-engine";

type Category = { id: string; name: string; type: string; color: string };

export default function ReceiptUploadModal({
  open,
  onClose,
  onSaved,
  categories,
  currency = "USD",
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  categories: Category[];
  currency?: string;
}) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [parsedResult, setParsedResult] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form edit fields
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  function resetState() {
    setImagePreview(null);
    setFileName(null);
    setScanning(false);
    setParsedResult(null);
    setError(null);
  }

  function handleClose() {
    resetState();
    onClose();
  }

  async function handleFileSelect(file: File) {
    if (!file || !file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPEG, PNG, WebP, GIF)");
      return;
    }

    setError(null);
    setFileName(file.name);

    // Read image as Data URL preview
    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      setImagePreview(dataUrl);

      // Start AI Scanning via Groq API
      setScanning(true);
      try {
        const imageText = await scanReceiptImageDataUrl(dataUrl, file.name);

        const res = await apiFetch<{ parsed: any }>("/api/transactions/scan-receipt", {
          method: "POST",
          body: JSON.stringify({
            fileName: file.name,
            dataUrl,
            imageText,
          }),
        });

        const p = res.parsed;
        setParsedResult(p);
        setType(p.type || "expense");
        setAmount(p.amount !== null && p.amount !== undefined ? String(p.amount) : "");
        setDescription(p.description || "Store Purchase Receipt");
        setCategoryId(p.categoryId || "");
        setDate(new Date().toISOString().slice(0, 10));
        setNote(`Scanned from picture: ${file.name}`);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Failed to scan receipt picture");
      } finally {
        setScanning(false);
      }
    };
    reader.readAsDataURL(file);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  }

  async function onSaveTransaction(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Please enter a valid amount greater than zero");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        type,
        amount: parsedAmount,
        description,
        categoryId: categoryId || null,
        date,
        note: note || null,
      };

      await apiFetch("/api/transactions", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("financeos:data-updated"));
      }

      onSaved();
      handleClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save transaction");
    } finally {
      setSaving(false);
    }
  }

  const filteredCategories = categories.filter((c) => c.type === type);
  const currentCurrency = parsedResult?.currency || currency;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40 backdrop-blur-sm p-0 sm:p-4 animate-fadeIn">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg p-6 animate-popIn max-h-[92vh] overflow-y-auto border border-ink/10 shadow-2xl">
        <div className="flex items-center justify-between mb-4 border-b border-ink/[0.06] pb-3">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-forest-50 text-forest-600 flex items-center justify-center">
              <Camera size={18} />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-ink leading-tight">Scan Picture / Receipt</h2>
              <p className="text-xs text-ink-muted">Upload any picture of income or expense for instant Groq Vision extraction</p>
            </div>
          </div>

          <button onClick={handleClose} className="text-ink-muted hover:text-ink p-1.5 rounded-xl hover:bg-ink/5" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <FormError>{error}</FormError>

        {/* STEP 1: Upload Dropzone */}
        {!imagePreview && (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-forest-500/30 hover:border-forest-500 bg-forest-50/30 hover:bg-forest-50/70 rounded-2xl p-8 text-center cursor-pointer transition-all group space-y-3"
          >
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            />

            <div className="h-14 w-14 rounded-2xl bg-white text-forest-600 flex items-center justify-center mx-auto shadow-xs group-hover:scale-110 transition-transform">
              <Upload size={24} />
            </div>

            <div>
              <p className="font-semibold text-sm text-ink">Click to upload or drag & drop image</p>
              <p className="text-xs text-ink-muted mt-1">
                Supports receipts, bills, salary slips, bank screenshots, and invoices (PNG, JPG, WebP)
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs text-forest-700 bg-white px-3.5 py-1.5 rounded-full border border-forest-100 font-semibold shadow-2xs">
              <Sparkles size={13} className="text-burgundy-500" /> Powered by Groq AI Vision
            </span>
          </div>
        )}

        {/* STEP 2: Scanning Loading State */}
        {scanning && (
          <div className="py-8 text-center space-y-4">
            <div className="relative mx-auto h-20 w-20 rounded-2xl bg-forest-50 overflow-hidden flex items-center justify-center border border-forest-100">
              {imagePreview && <img src={imagePreview} alt="Preview" className="h-full w-full object-cover opacity-60" />}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-forest-500/40 to-transparent animate-pulse" />
              <Sparkles size={24} className="absolute text-forest-700 animate-spin" />
            </div>
            <div>
              <p className="font-serif text-base font-bold text-ink">Groq Vision is analyzing image…</p>
              <p className="text-xs text-ink-muted mt-0.5">Extracting merchant, payable total, date & breakdown</p>
            </div>
          </div>
        )}

        {/* STEP 3: Scanned Review & Form Confirmation */}
        {imagePreview && !scanning && (
          <form onSubmit={onSaveTransaction} className="space-y-4 pt-1">
            {/* Image Preview Header */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-cream-50 border border-ink/[0.08]">
              <div className="flex items-center gap-3 min-w-0">
                <img src={imagePreview} alt="Receipt Preview" className="h-12 w-12 rounded-xl object-cover shrink-0 border border-ink/10" />
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 size={11} /> {parsedResult?.source === "groq_vision" ? "Groq Vision Analyzed" : "Scanned Successfully"}
                  </span>
                  <p className="text-xs font-semibold text-ink truncate mt-1">{fileName}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={resetState}
                className="text-xs font-semibold text-forest-600 hover:text-forest-700 px-3 py-1.5 rounded-xl bg-white border border-ink/10 hover:bg-cream-50"
              >
                Scan another
              </button>
            </div>

            {/* Warning Banner if amount is missing, ambiguous or unreadable */}
            {(parsedResult?.requiresConfirmation || !amount || parseFloat(amount) <= 0) && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex gap-2.5 items-start">
                <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Manual Confirmation Required</p>
                  <p className="text-amber-800/90 mt-0.5">
                    {parsedResult?.warningMessage || "Please verify and enter the final payable amount before saving."}
                  </p>
                </div>
              </div>
            )}

            {/* Income / Expense Toggle */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setType("expense");
                  const firstExp = categories.find((c) => c.type === "expense");
                  setCategoryId(firstExp?.id || "");
                }}
                className={`py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                  type === "expense" ? "bg-burgundy-500 text-white border-burgundy-500 shadow-xs" : "border-ink/12 text-ink-muted hover:bg-ink/5"
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => {
                  setType("income");
                  const firstInc = categories.find((c) => c.type === "income");
                  setCategoryId(firstInc?.id || "");
                }}
                className={`py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                  type === "income" ? "bg-forest-500 text-white border-forest-500 shadow-xs" : "border-ink/12 text-ink-muted hover:bg-ink/5"
                }`}
              >
                Income
              </button>
            </div>

            {/* Extracted Amount */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <Label htmlFor="scannedAmount">Extracted Amount ({currentCurrency})</Label>
                {parsedResult?.subtotal !== null && parsedResult?.subtotal !== undefined && (
                  <span className="text-[11px] text-ink-muted font-medium">
                    Subtotal: {parsedResult.subtotal} {parsedResult.tax ? `| Tax: ${parsedResult.tax}` : ""}
                  </span>
                )}
              </div>
              <Input
                id="scannedAmount"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter final payable amount"
                className="font-serif text-lg font-bold text-ink"
              />
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="scannedDesc">Merchant / Description</Label>
              <Input
                id="scannedDesc"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Starbucks, Amazon, Salary Deposit"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="scannedCategory">Category</Label>
                <Select id="scannedCategory" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  <option value="">Uncategorized</option>
                  {filteredCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label htmlFor="scannedDate">Date</Label>
                <Input id="scannedDate" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
            </div>

            <div>
              <Label htmlFor="scannedNote">Note</Label>
              <Input id="scannedNote" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional note" />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="secondary" className="flex-1" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1 bg-forest-600 hover:bg-forest-700" loading={saving}>
                Add Transaction <ArrowRight size={15} />
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
