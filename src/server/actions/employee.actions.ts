"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/server/require-user";
import { employeeService } from "@/server/services/employee.service";
import { createEmployeeSchema } from "@/lib/validations/employee";

export async function createEmployeeAction(input: unknown) {
  const user = await requireUser(["ADMIN"]);
  const parsed = createEmployeeSchema.parse(input);
  const created = await employeeService.create(parsed, user);
  revalidatePath("/employees");
  return created;
}
