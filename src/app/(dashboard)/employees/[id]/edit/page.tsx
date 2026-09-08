import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmployeeForm } from "@/components/employees/EmployeeForm";
import { requireUser } from "@/server/require-user";
import { listDepartments } from "@/server/services/department.service";
import { employeeService } from "@/server/services/employee.service";
import { AppError } from "@/lib/errors";
import { displayName } from "@/lib/utils";

export default async function EditEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["ADMIN"]);
  const { id } = await params;
  const departments = await listDepartments();

  let employee;
  try {
    employee = await employeeService.getById(id, user);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }

  return (
    <div>
      <PageHeader
        eyebrow={employee.employeeCode}
        title={`Edit ${displayName(employee.user.firstName, employee.user.lastName)}`}
        description="Salary and bank details are encrypted at rest and audited on save."
      />
      <EmployeeForm
        departments={departments}
        employeeId={employee.id}
        initial={{
          firstName: employee.user.firstName,
          lastName: employee.user.lastName,
          email: employee.user.email,
          employeeCode: employee.employeeCode,
          jobTitle: employee.jobTitle,
          hireDate: employee.hireDate,
          baseSalary: employee.baseSalary,
          departmentId: employee.departmentId,
          bankName: employee.bankName,
          bankAccountNumber: employee.bankAccountNumber,
          bankRoutingNumber: employee.bankRoutingNumber,
        }}
      />
    </div>
  );
}
