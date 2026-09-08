"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiClientError } from "@/lib/api-client";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);
    try {
      await api("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      router.push("/login");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to save the new password.");
    } finally {
      setPending(false);
    }
  }

  if (!token) {
    return (
      <p className="mt-6 text-sm text-alert">
        This reset link is missing a token. Request a new one from the forgot password page.
      </p>
    );
  }

  return (
    <form className="mt-6 space-y-4" onSubmit={onSubmit}>
      <Input name="password" type="password" placeholder="New password" required />
      <Input name="confirmPassword" type="password" placeholder="Confirm password" required />
      {error ? <p className="text-sm text-alert">{error}</p> : null}
      <Button className="w-full" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save password"}
      </Button>
      <Link href="/login" className="inline-block text-sm text-mist hover:text-ink">
        Back to login
      </Link>
    </form>
  );
}
