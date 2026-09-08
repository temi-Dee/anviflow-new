import { withAuth } from "@/server/middleware/auth.middleware";
import { withRBAC } from "@/server/middleware/rbac.middleware";
import { ok } from "@/lib/api-response";
import { createPayrollRunSchema } from "@/lib/validations/payroll";
import { payrollService } from "@/server/services/payroll.service";

export const GET = withAuth(
  withRBAC(["PAYROLL_OFFICER", "PAYROLL_ADMIN", "ADMIN"], async () => ok(await payrollService.list())),
);

export const POST = withAuth(
  withRBAC(["PAYROLL_OFFICER"], async (req, ctx) => {
    const body = createPayrollRunSchema.parse(await req.json());
    return ok(await payrollService.create(body, ctx.user), undefined, 201);
  }),
);
