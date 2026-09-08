import { withAuth } from "@/server/middleware/auth.middleware";
import { withRBAC } from "@/server/middleware/rbac.middleware";
import { fail, ok } from "@/lib/api-response";
import { payrollService } from "@/server/services/payroll.service";

export const GET = withAuth(
  withRBAC(["PAYROLL_OFFICER", "PAYROLL_ADMIN", "ADMIN"], async (_req, ctx) => {
    const id = ctx.params?.id;
    if (!id) return fail("VALIDATION_ERROR", "Missing payroll run id.", 400);
    return ok(await payrollService.getById(id));
  }),
);
