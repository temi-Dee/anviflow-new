import { PageHeader } from "@/components/shared/PageHeader";
import { EmployeeForm } from "@/components/employees/EmployeeForm";
import { requireUser } from "@/server/require-user";
import { listDepartments } from "@/server/services/department.service";

export default async function NewEmployeePage() {
  await requireUser(["ADMIN"]);
  const departments = await listDepartments();

  return (
    <div>
      <PageHeader
        eyebrow="People"
        title="Add employee"
        description="A user account is created with the Employee role and a one-time password."
      />
      <EmployeeForm departments={departments} />
    </div>
  );
}
