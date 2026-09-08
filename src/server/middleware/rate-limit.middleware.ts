import { fail } from "@/lib/api-response";
import { RATE_LIMITS } from "@/lib/constants";
import type { AuthedHandler } from "@/server/middleware/auth.middleware";

const hits = new Map<string, { count: number; resetAt: number }>();

export function withRateLimit(handler: AuthedHandler): AuthedHandler {
  return async (req, ctx) => {
    const key = ctx.user.id;
    const now = Date.now();
    const current = hits.get(key);

    if (!current || current.resetAt < now) {
      hits.set(key, { count: 1, resetAt: now + 60_000 });
      return handler(req, ctx);
    }

    current.count += 1;
    if (current.count > RATE_LIMITS.apiRequestsPerMinute) {
      return fail("AUTH_ACCOUNT_LOCKED", "Too many requests. Try again shortly.", 429);
    }

    return handler(req, ctx);
  };
}
