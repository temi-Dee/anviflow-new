import Link from "next/link";

export default function NotFound() {
  return (
    <main className="ledger-blotter flex min-h-screen items-center justify-center px-4">
      <div className="pay-packet max-w-md p-8 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-clasp">Missing stub</p>
        <h1 className="mt-2 font-display text-3xl">Page not found</h1>
        <p className="mt-2 text-sm text-mist">That route is not on the payroll desk.</p>
        <Link href="/" className="mt-5 inline-block text-sm text-clasp-dark hover:underline">
          Back to desk
        </Link>
      </div>
    </main>
  );
}
