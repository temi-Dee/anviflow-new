import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { PayrollStatusBadge } from "@/components/payroll/PayrollStatusBadge";
import { requireUser } from "@/server/require-user";
import { payrollService } from "@/server/services/payroll.service";
import { formatMoney, formatPayPeriod, hasAnyRole } from "@/lib/utils";
import type { PayrollStatus } from "@/types";

export default async function PayrollRunsPage() {
  const user = await requireUser(["PAYROLL_OFFICER", "PAYROLL_ADMIN", "ADMIN"]);
  const runs = await payrollService.list();
  const canCreate = hasAnyRole(user.roles, ["PAYROLL_OFFICER"]);

  return (
    <div>
      <PageHeader
        eyebrow="Cycle"
        title="Payroll runs"
        description="Officers draft a month and submit it. Admin approves or rejects before the period is closed."
        actions={
          canCreate ? (
            <Link
              href="/payroll/new"
              className="inline-flex h-10 items-center bg-ink px-4 text-sm text-packet hover:bg-ink-soft"
            >
              New payroll run
            </Link>
          ) : null
        }
      />
      {runs.length === 0 ? (
        <EmptyState
          title="No payroll runs"
          description="Open a draft for the current or a past month. Future periods are blocked."
          action={
            canCreate ? (
              <Link href="/payroll/new" className="inline-flex h-10 items-center bg-ink px-4 text-sm text-packet">
                New payroll run
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="pay-packet overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-stub font-mono text-[11px] uppercase tracking-[0.16em] text-mist">
              <tr>
                <th className="px-4 py-2 text-left">Period</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-right">Employees</th>
                <th className="px-4 py-2 text-right">Net</th>
                <th className="px-4 py-2 text-left">Initiated by</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => {
                const href =
                  run.status === "PENDING_APPROVAL" && hasAnyRole(user.roles, ["ADMIN"])
                    ? `/payroll/${run.id}/review`
                    : `/payroll/${run.id}`;
                return (
                  <tr key={run.id} className="border-t border-rule">
                    <td className="px-4 py-3">
                      <Link href={href} className="hover:underline">
                        {formatPayPeriod(run.payPeriodMonth, run.payPeriodYear)}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <PayrollStatusBadge status={run.status as PayrollStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">{run.employeeCount ?? "—"}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {run.totalNet == null ? "—" : formatMoney(run.totalNet)}
                    </td>
                    <td className="px-4 py-3 text-mist">
                      {run.initiator ? `${run.initiator.firstName} ${run.initiator.lastName}` : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
