import { PageHeader } from "@/components/shared/PageHeader";
import { NewPayrollRunForm } from "@/components/payroll/NewPayrollRunForm";
import { requireUser } from "@/server/require-user";

export default async function NewPayrollRunPage() {
  await requireUser(["PAYROLL_OFFICER"]);

  return (
    <div>
      <PageHeader
        eyebrow="Cycle"
        title="New payroll run"
        description="Select a past or current month. Only one run can exist per period — rejected runs should be reopened."
      />
      <NewPayrollRunForm />
    </div>
  );
}
