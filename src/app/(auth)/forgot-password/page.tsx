import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="pay-packet w-full max-w-md p-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-clasp">Reset token</p>
        <h1 className="mt-1 font-display text-3xl">Forgot password</h1>
        <p className="mt-2 text-sm text-mist">
          Enter your work email. If an account exists, a one-hour reset link will be sent.
        </p>
        <ForgotPasswordForm />
        <Link href="/login" className="mt-4 inline-block text-sm text-mist hover:text-ink">
          Back to login
        </Link>
      </div>
    </main>
  );
}
