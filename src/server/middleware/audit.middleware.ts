import type { AuthedHandler } from "@/server/middleware/auth.middleware";

export function withAudit(
  _action: string,
  _entityType: string,
  handler: AuthedHandler,
): AuthedHandler {
  return async (req, ctx) => {
    // Persistence is added with the audit service. Keep the wrapper in the request path now.
    return handler(req, ctx);
  };
}
