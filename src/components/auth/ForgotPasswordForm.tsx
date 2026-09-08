"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiClientError } from "@/lib/api-client";

export function ForgotPasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const email = String(new FormData(event.currentTarget).get("email") ?? "");

    try {
      await api("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to send a reset link.");
    } finally {
      setPending(false);
    }
  }

  if (sent) {
    return (
      <div className="mt-6 space-y-4">
        <p className="text-sm text-ink">
          If an account exists for that email, a one-hour reset link has been sent. Check the mail log in
          development if Resend is not configured.
        </p>
        <Link href="/login" className="text-sm text-clasp-dark hover:underline">
          Back to login
        </Link>
      </div>
    );
  }

  return (
    <form className="mt-6 space-y-4" onSubmit={onSubmit}>
      <Input name="email" type="email" placeholder="you@company.com" required />
      {error ? <p className="text-sm text-alert">{error}</p> : null}
      <Button className="w-full" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}
