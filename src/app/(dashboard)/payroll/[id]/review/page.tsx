import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { PayrollStatusBadge } from "@/components/payroll/PayrollStatusBadge";
import { PayrollRunEditor, type PayrollRunView } from "@/components/payroll/PayrollRunEditor";
import { PayrollReviewActions } from "@/components/payroll/PayrollReviewActions";
import { requireUser } from "@/server/require-user";
import { payrollService } from "@/server/services/payroll.service";
import { AppError } from "@/lib/errors";
import { formatMoney, formatPayPeriod } from "@/lib/utils";
import type { PayrollStatus } from "@/types";

export default async function PayrollReviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser(["ADMIN"]);
  const { id } = await params;

  let run;
  try {
    run = await payrollService.getById(id);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Approval"
        title={`Review ${formatPayPeriod(run.payPeriodMonth, run.payPeriodYear)}`}
        description="Salary line items are visible here. Rejection needs a reason of at least 10 characters."
        actions={<PayrollStatusBadge status={run.status as PayrollStatus} />}
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Summary label="Gross" value={run.totalGross} />
        <Summary label="Deductions" value={run.totalDeductions} />
        <Summary label="Net" value={run.totalNet} />
      </div>
      <PayrollRunEditor
        key={run.updatedAt}
        run={run as PayrollRunView}
        canEdit={false}
        canSubmit={false}
        canReopen={false}
      />
      <PayrollReviewActions runId={run.id} status={run.status} />
    </div>
  );
}

function Summary({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="pay-packet px-4 py-3">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-mist">{label}</p>
      <p className="mt-1 font-display text-2xl">{value == null ? "—" : formatMoney(value)}</p>
    </div>
  );
}
