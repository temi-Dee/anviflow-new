import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { DeactivateEmployeeButton } from "@/components/employees/DeactivateEmployeeButton";
import { requireUser } from "@/server/require-user";
import { employeeService } from "@/server/services/employee.service";
import { AppError } from "@/lib/errors";
import { displayName, formatMoney, hasAnyRole } from "@/lib/utils";

export default async function EmployeeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["ADMIN", "PAYROLL_ADMIN", "PAYROLL_OFFICER"]);
  const { id } = await params;

  let employee;
  try {
    employee = await employeeService.getById(id, user);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }

  const canManage = hasAnyRole(user.roles, ["ADMIN"]);
  const name = displayName(employee.user.firstName, employee.user.lastName);

  return (
    <div>
      <PageHeader
        eyebrow={employee.employeeCode}
        title={name}
        description={employee.jobTitle}
        actions={
          canManage ? (
            <div className="flex gap-2">
              <Link
                href={`/employees/${employee.id}/edit`}
                className="inline-flex h-10 items-center border border-rule bg-packet px-4 text-sm hover:bg-stub"
              >
                Edit
              </Link>
              {employee.isActive ? <DeactivateEmployeeButton employeeId={employee.id} name={name} /> : null}
            </div>
          ) : null
        }
      />
      <div className="pay-packet grid max-w-2xl gap-4 p-6 sm:grid-cols-2">
        <Detail label="Email" value={employee.user.email} />
        <Detail label="Department" value={employee.department?.name ?? "Unassigned"} />
        <Detail label="Hire date" value={employee.hireDate} />
        <Detail
          label="Base salary"
          value={employee.baseSalary == null ? "Hidden for this role" : formatMoney(employee.baseSalary)}
        />
        <Detail label="Status" value={employee.isActive ? "Active" : "Inactive"} />
        <Detail label="Bank" value={employee.bankName ?? "—"} />
        <Detail label="Account" value={employee.bankAccountNumber ?? "—"} />
        <Detail label="Routing" value={employee.bankRoutingNumber ?? "—"} />
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-mist">{label}</p>
      <p className="mt-1 text-sm">{value}</p>
    </div>
  );
}
