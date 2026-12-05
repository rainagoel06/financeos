"use client";
import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Input, Label, FormError, FormSuccess } from "@/components/ui";
import { apiFetch, ApiError } from "@/lib/api-client";

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords don't match");
      return;
    }
    setLoading(true);
    try {
      await apiFetch("/api/auth/reset-password", { method: "POST", body: JSON.stringify({ token, password }) });
      setDone(true);
      setTimeout(() => router.push("/login"), 1800);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <div className="animate-fadeUp">
        <FormError>This reset link is missing a token. Request a new one.</FormError>
        <Link href="/forgot-password" className="text-sm text-forest-500 font-medium hover:text-forest-600 block text-center mt-4">
          Request new link
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fadeUp">
      <h1 className="font-serif text-3xl text-ink mb-1.5">Set a new password</h1>
      <p className="text-ink-muted text-sm mb-8">Choose something you haven&apos;t used before.</p>
      {done ? (
        <div className="space-y-4 text-center py-2">
          <div className="mx-auto h-12 w-12 rounded-full bg-forest-50 text-forest-600 flex items-center justify-center text-xl font-bold border border-forest-100">
            ✓
          </div>
          <FormSuccess>Password updated successfully! Redirecting to sign in…</FormSuccess>
          <Link href="/login" className="block w-full">
            <Button className="w-full mt-2">Sign in with new password</Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <FormError>{error}</FormError>
          <div>
            <Label htmlFor="password">New password</Label>
            <Input id="password" type="password" required minLength={8} autoFocus value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
          </div>
          <div>
            <Label htmlFor="confirm">Confirm password</Label>
            <Input id="confirm" type="password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat password" />
          </div>
          <Button type="submit" className="w-full" loading={loading}>
            Update password
          </Button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
