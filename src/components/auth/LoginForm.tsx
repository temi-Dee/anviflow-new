"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { loginAction } from "@/server/actions/auth.actions";

export function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const [state, action, pending] = useActionState(loginAction, null);

  return (
    <form className="space-y-4 px-6 py-6" action={action}>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <Field label="Work email">
        <Input name="email" type="email" autoComplete="email" placeholder="you@company.com" required />
      </Field>
      <Field label="Password">
        <Input name="password" type="password" autoComplete="current-password" required />
      </Field>
      {state?.error ? <p className="text-sm text-alert">{state.error}</p> : null}
      <Button className="w-full" type="submit" disabled={pending}>
        {pending ? "Checking packet…" : "Open packet"}
      </Button>
      <div className="flex items-center justify-between text-sm">
        <Link href="/forgot-password" className="text-mist underline-offset-4 hover:text-ink hover:underline">
          Forgot password
        </Link>
      </div>
    </form>
  );
}
