"use client";
import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api-client";
import { Button } from "@/components/ui";

function VerifyBody() {
  const params = useSearchParams();
  const token = params.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setError("Missing verification token.");
      return;
    }
    apiFetch("/api/auth/verify-email", { method: "POST", body: JSON.stringify({ token }) })
      .then(() => setStatus("success"))
      .catch((err) => {
        setStatus("error");
        setError(err instanceof ApiError ? err.message : "Verification failed");
      });
  }, [token]);

  return (
    <div className="animate-fadeUp text-center">
      {status === "loading" && (
        <>
          <div className="mx-auto h-10 w-10 rounded-full border-2 border-forest-500 border-t-transparent animate-spin mb-4" />
          <p className="text-ink-muted text-sm">Verifying your email…</p>
        </>
      )}
      {status === "success" && (
        <>
          <div className="mx-auto h-14 w-14 rounded-full bg-forest-50 text-forest-500 flex items-center justify-center text-2xl mb-4">✓</div>
          <h1 className="font-serif text-2xl text-ink mb-2">Email verified</h1>
          <p className="text-ink-muted text-sm mb-6">Your address is confirmed. You're all set.</p>
          <Link href="/dashboard">
            <Button className="w-full">Go to dashboard</Button>
          </Link>
        </>
      )}
      {status === "error" && (
        <>
          <div className="mx-auto h-14 w-14 rounded-full bg-burgundy-50 text-burgundy-500 flex items-center justify-center text-2xl mb-4">!</div>
          <h1 className="font-serif text-2xl text-ink mb-2">Verification failed</h1>
          <p className="text-ink-muted text-sm mb-6">{error}</p>
          <Link href="/settings">
            <Button variant="secondary" className="w-full">Go to settings to resend</Button>
          </Link>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyBody />
    </Suspense>
  );
}
