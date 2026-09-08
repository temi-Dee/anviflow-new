"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/server/require-user";
import { payrollService } from "@/server/services/payroll.service";
import { createPayrollRunSchema } from "@/lib/validations/payroll";

export async function createPayrollRunAction(input: unknown) {
  const user = await requireUser(["PAYROLL_OFFICER"]);
  const parsed = createPayrollRunSchema.parse(input);
  const created = await payrollService.create(parsed, user);
  revalidatePath("/payroll");
  return created;
}
