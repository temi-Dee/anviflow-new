"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[50vh] items-center justify-center px-4">
      <div className="pay-packet max-w-md p-8 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-alert">Fault</p>
        <h1 className="mt-2 font-display text-3xl">Something went wrong</h1>
        <p className="mt-2 text-sm text-mist">{error.message || "An unexpected error occurred."}</p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 inline-flex h-10 items-center bg-ink px-4 text-sm text-packet"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
