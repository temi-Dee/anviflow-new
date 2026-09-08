import { withAuth } from "@/server/middleware/auth.middleware";
import { withRBAC } from "@/server/middleware/rbac.middleware";
import { notImplemented } from "@/lib/api-response";

export const PUT = withAuth(
  withRBAC(["PAYROLL_ADMIN"], async () => notImplemented("Update tax rule")),
);
