import { withAuth } from "@/server/middleware/auth.middleware";
import { withRBAC } from "@/server/middleware/rbac.middleware";
import { fail, ok } from "@/lib/api-response";
import { updateEmployeeSchema } from "@/lib/validations/employee";
import { employeeService } from "@/server/services/employee.service";

export const GET = withAuth(
  withRBAC(["ADMIN", "PAYROLL_ADMIN", "PAYROLL_OFFICER"], async (_req, ctx) => {
    const id = ctx.params?.id;
    if (!id) return fail("VALIDATION_ERROR", "Missing employee id.", 400);
    return ok(await employeeService.getById(id, ctx.user));
  }),
);

export const PUT = withAuth(
  withRBAC(["ADMIN"], async (req, ctx) => {
    const id = ctx.params?.id;
    if (!id) return fail("VALIDATION_ERROR", "Missing employee id.", 400);
    const body = updateEmployeeSchema.parse(await req.json());
    return ok(await employeeService.update(id, body, ctx.user));
  }),
);

export const DELETE = withAuth(
  withRBAC(["ADMIN"], async (_req, ctx) => {
    const id = ctx.params?.id;
    if (!id) return fail("VALIDATION_ERROR", "Missing employee id.", 400);
    return ok(await employeeService.deactivate(id, ctx.user));
  }),
);
