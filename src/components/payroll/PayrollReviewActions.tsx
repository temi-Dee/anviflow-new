"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { api, ApiClientError } from "@/lib/api-client";

export function PayrollReviewActions({ runId, status }: { runId: string; status: string }) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"approve" | "reject" | null>(null);

  if (status !== "PENDING_APPROVAL") {
    return null;
  }

  async function approve() {
    setError(null);
    setPending("approve");
    try {
      await api(`/api/payroll-runs/${runId}/approve`, { method: "POST" });
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to approve this run.");
    } finally {
      setPending(null);
    }
  }

  async function reject() {
    setError(null);
    if (reason.trim().length < 10) {
      setError("Rejection reason must be at least 10 characters.");
      return;
    }
    setPending("reject");
    try {
      await api(`/api/payroll-runs/${runId}/reject`, {
        method: "POST",
        body: JSON.stringify({ reason: reason.trim() }),
      });
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to reject this run.");
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="pay-packet mt-6 max-w-xl p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-clasp">Admin stamp</p>
      <h2 className="mt-1 font-display text-2xl">Approve or send back</h2>
      <p className="mt-2 text-sm text-mist">
        Approval completes the run and issues payslip records. Rejection returns the period to the officer with a
        reason.
      </p>
      <label className="mt-4 block text-sm">
        <span className="mb-1 block font-mono text-[11px] uppercase tracking-[0.16em] text-mist">
          Rejection reason
        </span>
        <textarea
          className="min-h-24 w-full rounded-sm border border-rule bg-packet px-3 py-2 text-sm text-ink"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Explain what must change before resubmission."
        />
      </label>
      {error ? <p className="mt-2 text-sm text-alert">{error}</p> : null}
      <div className="mt-4 flex gap-2">
        <Button type="button" disabled={pending !== null} onClick={approve}>
          {pending === "approve" ? "Approving…" : "Approve payroll"}
        </Button>
        <Button variant="danger" type="button" disabled={pending !== null} onClick={reject}>
          {pending === "reject" ? "Rejecting…" : "Reject"}
        </Button>
      </div>
    </div>
  );
}
