import { withAuth } from "@/server/middleware/auth.middleware";
import { withRBAC } from "@/server/middleware/rbac.middleware";
import { notImplemented, ok } from "@/lib/api-response";
import { listDepartments } from "@/server/services/department.service";

export const GET = withAuth(
  withRBAC(["ADMIN", "PAYROLL_ADMIN", "PAYROLL_OFFICER"], async () => ok(await listDepartments())),
);

export const POST = withAuth(withRBAC(["ADMIN"], async () => notImplemented("Create department")));
