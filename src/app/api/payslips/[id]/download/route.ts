import { withAuth } from "@/server/middleware/auth.middleware";
import { withRBAC } from "@/server/middleware/rbac.middleware";
import { notImplemented } from "@/lib/api-response";

export const GET = withAuth(
  withRBAC(
    ["EMPLOYEE", "SUPER_ADMIN", "ADMIN", "PAYROLL_ADMIN", "PAYROLL_OFFICER", "MANAGER"],
    async () => notImplemented("Download payslip PDF"),
  ),
);
