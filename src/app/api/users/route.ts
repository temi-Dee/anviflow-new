import { withAuth } from "@/server/middleware/auth.middleware";
import { withRBAC } from "@/server/middleware/rbac.middleware";
import { notImplemented } from "@/lib/api-response";

export const GET = withAuth(
  withRBAC(["SUPER_ADMIN"], async () => notImplemented("List users")),
);

export const POST = withAuth(
  withRBAC(["SUPER_ADMIN"], async () => notImplemented("Create user")),
);
