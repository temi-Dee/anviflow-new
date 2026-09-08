import { withAuth } from "@/server/middleware/auth.middleware";
import { withRBAC } from "@/server/middleware/rbac.middleware";
import { ok } from "@/lib/api-response";
import { createEmployeeSchema } from "@/lib/validations/employee";
import { employeeService } from "@/server/services/employee.service";

export const GET = withAuth(
  withRBAC(["ADMIN", "PAYROLL_ADMIN", "PAYROLL_OFFICER"], async (_req, ctx) =>
    ok(await employeeService.list(ctx.user)),
  ),
);

export const POST = withAuth(
  withRBAC(["ADMIN"], async (req, ctx) => {
    const body = createEmployeeSchema.parse(await req.json());
    const created = await employeeService.create(body, ctx.user);
    return ok(created, undefined, 201);
  }),
);
