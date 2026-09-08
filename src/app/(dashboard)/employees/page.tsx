import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { requireUser } from "@/server/require-user";
import { employeeService } from "@/server/services/employee.service";
import { displayName, formatMoney, hasAnyRole } from "@/lib/utils";

export default async function EmployeesPage() {
  const user = await requireUser(["ADMIN", "PAYROLL_ADMIN", "PAYROLL_OFFICER"]);
  const employees = await employeeService.list(user);
  const canManage = hasAnyRole(user.roles, ["ADMIN"]);

  return (
    <div>
      <PageHeader
        eyebrow="People"
        title="Employees"
        description="Create, edit, and deactivate employee records. Salary stays hidden from Payroll Admin."
        actions={
          canManage ? (
            <Link
              href="/employees/new"
              className="inline-flex h-10 items-center bg-ink px-4 text-sm text-packet hover:bg-ink-soft"
            >
              Add employee
            </Link>
          ) : null
        }
      />
      {employees.length === 0 ? (
        <EmptyState
          title="No employee records yet"
          description="Add the first employee to start a payroll cycle."
          action={
            canManage ? (
              <Link href="/employees/new" className="inline-flex h-10 items-center bg-ink px-4 text-sm text-packet">
                Add employee
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="pay-packet overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-stub font-mono text-[11px] uppercase tracking-[0.16em] text-mist">
              <tr>
                <th className="px-4 py-2 text-left">Code</th>
                <th className="px-4 py-2 text-left">Name</th>
                <th className="px-4 py-2 text-left">Title</th>
                <th className="px-4 py-2 text-left">Department</th>
                <th className="px-4 py-2 text-right">Salary</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((employee) => (
                <tr key={employee.id} className="border-t border-rule">
                  <td className="px-4 py-3 font-mono text-xs">{employee.employeeCode}</td>
                  <td className="px-4 py-3">
                    <Link href={`/employees/${employee.id}`} className="hover:underline">
                      {displayName(employee.user.firstName, employee.user.lastName)}
                    </Link>
                    <p className="text-xs text-mist">{employee.user.email}</p>
                  </td>
                  <td className="px-4 py-3">{employee.jobTitle}</td>
                  <td className="px-4 py-3">{employee.department?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {employee.baseSalary == null ? "Hidden" : formatMoney(employee.baseSalary)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
