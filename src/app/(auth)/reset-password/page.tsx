import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="pay-packet w-full max-w-md p-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-clasp">New password</p>
        <h1 className="mt-1 font-display text-3xl">Set password</h1>
        <p className="mt-2 text-sm text-mist">
          Use at least 8 characters, with 1 uppercase letter, 1 number, and 1 special character.
        </p>
        <Suspense fallback={<p className="mt-6 text-sm text-mist">Checking reset token…</p>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </main>
  );
}
