"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button, Input, Label, FormError } from "@/components/ui";
import { apiFetch, ApiError } from "@/lib/api-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [devLink, setDevLink] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ ok: boolean; devResetLink?: string }>("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setSent(true);
      if (res.devResetLink) setDevLink(res.devResetLink);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-fadeUp">
      <h1 className="font-serif text-3xl text-ink mb-1.5">Reset your password</h1>
      <p className="text-ink-muted text-sm mb-8">We&apos;ll email you a secure link.</p>
      {sent ? (
        <div className="space-y-5">
          <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-emerald-900 flex items-start gap-3">
            <CheckCircle2 size={20} className="text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-sm">Reset link generated</p>
              <p className="text-emerald-800">If an account exists for <strong className="text-emerald-950">{email}</strong>, a reset link is on its way.</p>
            </div>
          </div>

          {devLink && (
            <div className="rounded-2xl bg-cream-50 border border-ink/[0.08] p-5 space-y-3.5 shadow-xs">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-forest-500 animate-ping" />
                <p className="text-xs font-semibold text-ink uppercase tracking-wider">Direct Action</p>
              </div>
              <p className="text-xs text-ink-muted leading-relaxed">
                Click the button below to open the reset password screen immediately and set your new password:
              </p>
              <Link
                href={devLink.replace(/^https?:\/\/[^/]+/, "")}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-forest-600 hover:bg-forest-700 text-white font-semibold text-sm rounded-xl shadow-xs transition-all hover:scale-[1.01]"
              >
                <span>Click here to Reset Password Now</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          )}

          <Link href="/login" className="text-sm text-forest-600 font-semibold hover:text-forest-700 block text-center pt-1">
            ← Back to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <FormError>{error}</FormError>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <Button type="submit" className="w-full" loading={loading}>
            Send reset link
          </Button>
          <Link href="/login" className="text-sm text-forest-500 font-medium hover:text-forest-600 block text-center">
            Back to sign in
          </Link>
        </form>
      )}
    </div>
  );
}
