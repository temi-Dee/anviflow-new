import { withAuth } from "@/server/middleware/auth.middleware";
import { withRBAC } from "@/server/middleware/rbac.middleware";
import { fail, ok } from "@/lib/api-response";
import { rejectPayrollSchema } from "@/lib/validations/payroll";
import { payrollService } from "@/server/services/payroll.service";

export const POST = withAuth(
  withRBAC(["ADMIN"], async (req, ctx) => {
    const id = ctx.params?.id;
    if (!id) return fail("VALIDATION_ERROR", "Missing payroll run id.", 400);
    const body = rejectPayrollSchema.parse(await req.json());
    return ok(await payrollService.reject(id, body.reason, ctx.user));
  }),
);
