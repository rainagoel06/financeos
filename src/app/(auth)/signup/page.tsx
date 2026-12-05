"use client";
import { useState } from "react";
import Link from "next/link";
import { Button, Input, Label, FormError } from "@/components/ui";
import { apiFetch, ApiError } from "@/lib/api-client";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiFetch("/api/auth/signup", { method: "POST", body: JSON.stringify({ name, email, password }) });
      window.location.href = "/dashboard";
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="animate-fadeUp">
      <h1 className="font-serif text-3xl text-ink mb-1.5">Create your account</h1>
      <p className="text-ink-muted text-sm mb-8">Set up FinanceOS in under a minute.</p>
      <form onSubmit={onSubmit} className="space-y-4">
        <FormError>{error}</FormError>
        <div>
          <Label htmlFor="name">Full name</Label>
          <Input id="name" required autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Jordan Avery" />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
        </div>
        <Button type="submit" className="w-full" loading={loading}>
          Create account
        </Button>
      </form>
      <p className="text-sm text-ink-muted mt-6 text-center">
        Already have an account?{" "}
        <Link href="/login" className="text-forest-500 font-medium hover:text-forest-600">
          Sign in
        </Link>
      </p>
    </div>
  );
}
