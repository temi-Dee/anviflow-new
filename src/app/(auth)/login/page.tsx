import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="pay-packet w-full max-w-md">
        <div className="bg-stub px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-clasp">Employee copy</p>
              <h1 className="font-display text-3xl text-ink">AnviFlow</h1>
            </div>
            <span className="clasp-dot" aria-hidden="true" />
          </div>
          <p className="mt-2 text-sm text-mist">Sign in to open this month&apos;s pay packet.</p>
        </div>
        <div className="perforation" aria-hidden="true" />
        <Suspense fallback={<div className="px-6 py-6 text-sm text-mist">Opening the lock…</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
