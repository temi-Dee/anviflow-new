import { z } from "zod";

export const createPayrollRunSchema = z.object({
  payPeriodMonth: z.coerce.number().int().min(1).max(12),
  payPeriodYear: z.coerce.number().int().min(2020).max(2030),
});

export const updateEntriesSchema = z.object({
  entries: z.array(
    z.object({
      employeeProfileId: z.string().uuid(),
      overtime: z.coerce.number().min(0),
      bonus: z.coerce.number().min(0),
      otherDeductions: z.coerce.number().min(0).optional(),
    }),
  ),
});

export const rejectPayrollSchema = z.object({
  reason: z.string().min(10, "Rejection reason must be at least 10 characters"),
});

export type CreatePayrollRunInput = z.infer<typeof createPayrollRunSchema>;
export type UpdateEntriesInput = z.infer<typeof updateEntriesSchema>;
export type RejectPayrollInput = z.infer<typeof rejectPayrollSchema>;
