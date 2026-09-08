import { z } from "zod";
import { passwordSchema } from "@/lib/validations/auth";

const roleEnum = z.enum([
  "SUPER_ADMIN",
  "ADMIN",
  "PAYROLL_ADMIN",
  "PAYROLL_OFFICER",
  "MANAGER",
  "EMPLOYEE",
]);

export const createUserSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email(),
  password: passwordSchema,
  roles: z.array(roleEnum).min(1),
});

export const updateUserSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  email: z.string().email().optional(),
  isActive: z.boolean().optional(),
});

export const assignRoleSchema = z.object({
  roles: z.array(roleEnum).min(1),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type AssignRoleInput = z.infer<typeof assignRoleSchema>;
