import { withAuth } from "@/server/middleware/auth.middleware";
import { withRBAC } from "@/server/middleware/rbac.middleware";
import { notImplemented } from "@/lib/api-response";

export const GET = withAuth(
  withRBAC(["PAYROLL_OFFICER", "ADMIN"], async () => notImplemented("List payslips for run")),
);
