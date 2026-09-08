import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/shared/PageHeader";
import { PayrollStatusBadge } from "@/components/payroll/PayrollStatusBadge";
import { PayrollRunEditor, type PayrollRunView } from "@/components/payroll/PayrollRunEditor";
import { PayrollReviewActions } from "@/components/payroll/PayrollReviewActions";
import { requireUser } from "@/server/require-user";
import { payrollService } from "@/server/services/payroll.service";
import { AppError } from "@/lib/errors";
import { formatPayPeriod, hasAnyRole } from "@/lib/utils";
import type { PayrollStatus } from "@/types";

export default async function PayrollRunDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["PAYROLL_OFFICER", "PAYROLL_ADMIN", "ADMIN"]);
  const { id } = await params;

  let run;
  try {
    run = await payrollService.getById(id);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }

  const canEdit = hasAnyRole(user.roles, ["PAYROLL_OFFICER"]);
  const canApprove = hasAnyRole(user.roles, ["ADMIN"]);

  return (
    <div>
      <PageHeader
        eyebrow="Cycle"
        title={formatPayPeriod(run.payPeriodMonth, run.payPeriodYear)}
        description="Line items carry overtime and bonus as earnings. Tax uses the active company rule."
        actions={<PayrollStatusBadge status={run.status as PayrollStatus} />}
      />
      {run.status === "PENDING_APPROVAL" && canApprove ? (
        <p className="mb-4 text-sm">
          <Link href={`/payroll/${run.id}/review`} className="text-clasp-dark hover:underline">
            Open the admin review desk
          </Link>
        </p>
      ) : null}
      <PayrollRunEditor
        key={run.updatedAt}
        run={run as PayrollRunView}
        canEdit={canEdit}
        canSubmit={canEdit}
        canReopen={canEdit}
      />
      {canApprove ? <PayrollReviewActions runId={run.id} status={run.status} /> : null}
    </div>
  );
}
