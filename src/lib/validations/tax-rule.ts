import { z } from "zod";

export const taxBracketSchema = z.object({
  min: z.number().min(0),
  max: z.number().min(0).nullable(),
  rate: z.number().min(0).max(1),
});

export const createTaxRuleSchema = z
  .object({
    name: z.string().min(1).max(100),
    type: z.enum(["FLAT_RATE", "PROGRESSIVE"]),
    rate: z.number().min(0).max(1).nullable().optional(),
    brackets: z.array(taxBracketSchema).nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (value) => (value.type === "FLAT_RATE" ? value.rate != null : (value.brackets?.length ?? 0) > 0),
    { message: "Flat-rate rules need a rate; progressive rules need brackets" },
  );

export const updateTaxRuleSchema = createTaxRuleSchema;

export type CreateTaxRuleInput = z.infer<typeof createTaxRuleSchema>;
