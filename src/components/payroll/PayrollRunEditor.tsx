"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiClientError } from "@/lib/api-client";
import { formatMoney } from "@/lib/utils";
import type { PayrollStatus } from "@/types";

export type PayrollEntryView = {
  id: string;
  employeeProfileId: string;
  baseSalary: number;
  overtime: number;
  bonus: number;
  otherDeductions: number;
  grossPay: number;
  taxAmount: number;
  totalDeductions: number;
  netPay: number;
  employee?: {
    employeeCode: string;
    jobTitle: string;
    department: string | null;
    user: { firstName: string; lastName: string; email: string };
  };
};

export type PayrollRunView = {
  id: string;
  status: PayrollStatus;
  rejectionReason: string | null;
  totalGross: number | null;
  totalDeductions: number | null;
  totalNet: number | null;
  employeeCount: number | null;
  updatedAt?: string;
  entries?: PayrollEntryView[];
};

export function PayrollRunEditor({
  run,
  canEdit,
  canSubmit,
  canReopen,
}: {
  run: PayrollRunView;
  canEdit: boolean;
  canSubmit: boolean;
  canReopen: boolean;
}) {
  const router = useRouter();
  const [rows, setRows] = useState(
    () =>
      run.entries?.map((entry) => ({
        employeeProfileId: entry.employeeProfileId,
        overtime: entry.overtime,
        bonus: entry.bonus,
        otherDeductions: entry.otherDeductions,
      })) ?? [],
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"save" | "submit" | "reopen" | null>(null);

  const editable = canEdit && run.status === "DRAFT";

  const previewTotals = useMemo(() => {
    return (run.entries ?? []).reduce(
      (sum, entry, index) => {
        const overtime = rows[index]?.overtime ?? entry.overtime;
        const bonus = rows[index]?.bonus ?? entry.bonus;
        const gross = entry.baseSalary + overtime + bonus;
        return {
          gross: sum.gross + gross,
          count: sum.count + 1,
        };
      },
      { gross: 0, count: 0 },
    );
  }, [rows, run.entries]);

  function updateRow(index: number, field: "overtime" | "bonus" | "otherDeductions", value: string) {
    setRows((current) =>
      current.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: Number(value || 0) } : row,
      ),
    );
  }

  async function save() {
    setError(null);
    setPending("save");
    try {
      await api(`/api/payroll-runs/${run.id}/entries`, {
        method: "PUT",
        body: JSON.stringify({ entries: rows }),
      });
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to save line items.");
    } finally {
      setPending(null);
    }
  }

  async function submit() {
    setError(null);
    setPending("submit");
    try {
      if (editable) {
        await api(`/api/payroll-runs/${run.id}/entries`, {
          method: "PUT",
          body: JSON.stringify({ entries: rows }),
        });
      }
      await api(`/api/payroll-runs/${run.id}/submit`, { method: "POST" });
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to submit this payroll run.");
    } finally {
      setPending(null);
    }
  }

  async function reopen() {
    setError(null);
    setPending("reopen");
    try {
      await api(`/api/payroll-runs/${run.id}/reopen`, { method: "POST" });
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to reopen this payroll run.");
    } finally {
      setPending(null);
    }
  }

  const entries = run.entries ?? [];

  return (
    <div className="space-y-4">
      {run.status === "REJECTED" && run.rejectionReason ? (
        <div className="border border-alert/30 bg-alert/5 px-4 py-3 text-sm text-alert">
          Rejected: {run.rejectionReason}
        </div>
      ) : null}

      <div className="pay-packet overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-stub font-mono text-[11px] uppercase tracking-[0.16em] text-mist">
            <tr>
              <th className="px-3 py-2 text-left">Employee</th>
              <th className="px-3 py-2 text-right">Base</th>
              <th className="px-3 py-2 text-right">Overtime</th>
              <th className="px-3 py-2 text-right">Bonus</th>
              <th className="px-3 py-2 text-right">Other ded.</th>
              <th className="px-3 py-2 text-right">Gross</th>
              <th className="px-3 py-2 text-right">Tax</th>
              <th className="px-3 py-2 text-right">Net</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, index) => (
              <tr key={entry.id} className="border-t border-rule">
                <td className="px-3 py-2">
                  <p className="font-medium">
                    {entry.employee
                      ? `${entry.employee.user.firstName} ${entry.employee.user.lastName}`
                      : entry.employeeProfileId}
                  </p>
                  <p className="font-mono text-[11px] text-mist">
                    {entry.employee?.employeeCode} · {entry.employee?.jobTitle}
                  </p>
                </td>
                <td className="px-3 py-2 text-right tabular-nums">{formatMoney(entry.baseSalary)}</td>
                <td className="px-3 py-2 text-right">
                  {editable ? (
                    <Input
                      className="h-8 text-right"
                      type="number"
                      min={0}
                      step="0.01"
                      value={rows[index]?.overtime ?? 0}
                      onChange={(event) => updateRow(index, "overtime", event.target.value)}
                    />
                  ) : (
                    formatMoney(entry.overtime)
                  )}
                </td>
                <td className="px-3 py-2 text-right">
                  {editable ? (
                    <Input
                      className="h-8 text-right"
                      type="number"
                      min={0}
                      step="0.01"
                      value={rows[index]?.bonus ?? 0}
                      onChange={(event) => updateRow(index, "bonus", event.target.value)}
                    />
                  ) : (
                    formatMoney(entry.bonus)
                  )}
                </td>
                <td className="px-3 py-2 text-right">
                  {editable ? (
                    <Input
                      className="h-8 text-right"
                      type="number"
                      min={0}
                      step="0.01"
                      value={rows[index]?.otherDeductions ?? 0}
                      onChange={(event) => updateRow(index, "otherDeductions", event.target.value)}
                    />
                  ) : (
                    formatMoney(entry.otherDeductions)
                  )}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">{formatMoney(entry.grossPay)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatMoney(entry.taxAmount)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatMoney(entry.netPay)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {entries.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-mist">
            No active employees were available when this draft was opened.
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-mist">
          {run.employeeCount ?? previewTotals.count} packets
          {run.totalNet != null ? ` · net ${formatMoney(run.totalNet)}` : ` · gross preview ${formatMoney(previewTotals.gross)}`}
        </p>
        <div className="flex flex-wrap gap-2">
          {editable ? (
            <Button variant="secondary" type="button" disabled={pending !== null} onClick={save}>
              {pending === "save" ? "Saving…" : "Save line items"}
            </Button>
          ) : null}
          {canSubmit && run.status === "DRAFT" ? (
            <Button type="button" disabled={pending !== null || entries.length === 0} onClick={submit}>
              {pending === "submit" ? "Submitting…" : "Submit for approval"}
            </Button>
          ) : null}
          {canReopen && run.status === "REJECTED" ? (
            <Button type="button" disabled={pending !== null} onClick={reopen}>
              {pending === "reopen" ? "Reopening…" : "Reopen as draft"}
            </Button>
          ) : null}
        </div>
      </div>
      {error ? <p className="text-sm text-alert">{error}</p> : null}
    </div>
  );
}
