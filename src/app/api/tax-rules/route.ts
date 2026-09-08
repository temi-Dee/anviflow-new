import { withAuth } from "@/server/middleware/auth.middleware";
import { withRBAC } from "@/server/middleware/rbac.middleware";
import { notImplemented } from "@/lib/api-response";

export const GET = withAuth(
  withRBAC(["PAYROLL_ADMIN", "ADMIN"], async () => notImplemented("List tax rules")),
);

export const POST = withAuth(
  withRBAC(["PAYROLL_ADMIN"], async () => notImplemented("Create tax rule")),
);
