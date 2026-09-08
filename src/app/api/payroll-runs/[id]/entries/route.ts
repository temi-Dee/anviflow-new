import { withAuth } from "@/server/middleware/auth.middleware";
import { withRBAC } from "@/server/middleware/rbac.middleware";
import { fail, ok } from "@/lib/api-response";
import { updateEntriesSchema } from "@/lib/validations/payroll";
import { payrollService } from "@/server/services/payroll.service";

export const PUT = withAuth(
  withRBAC(["PAYROLL_OFFICER"], async (req, ctx) => {
    const id = ctx.params?.id;
    if (!id) return fail("VALIDATION_ERROR", "Missing payroll run id.", 400);
    const body = updateEntriesSchema.parse(await req.json());
    return ok(await payrollService.updateEntries(id, body, ctx.user));
  }),
);
