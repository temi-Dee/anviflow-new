import type { TaxBracket, TaxType } from "@/types";

export interface PayComponents {
  baseSalary: number;
  overtime?: number;
  bonus?: number;
  otherDeductions?: number;
}

export interface TaxRuleInput {
  type: TaxType;
  rate?: number | null;
  brackets?: TaxBracket[] | null;
}

export interface PayCalculation {
  grossPay: number;
  taxAmount: number;
  otherDeductions: number;
  totalDeductions: number;
  netPay: number;
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export function calculateTax(grossPay: number, rule: TaxRuleInput | null): number {
  if (!rule) return 0;

  if (rule.type === "FLAT_RATE") {
    return roundMoney(grossPay * (rule.rate ?? 0));
  }

  const brackets = [...(rule.brackets ?? [])].sort((a, b) => a.min - b.min);
  let tax = 0;

  for (const bracket of brackets) {
    if (grossPay <= bracket.min) continue;
    const upper = bracket.max ?? grossPay;
    const taxable = Math.min(grossPay, upper) - bracket.min;
    if (taxable > 0) {
      tax += taxable * bracket.rate;
    }
  }

  return roundMoney(tax);
}

export function calculatePay(components: PayComponents, taxRule: TaxRuleInput | null): PayCalculation {
  const overtime = components.overtime ?? 0;
  const bonus = components.bonus ?? 0;
  const otherDeductions = components.otherDeductions ?? 0;
  const grossPay = roundMoney(components.baseSalary + overtime + bonus);
  const taxAmount = calculateTax(grossPay, taxRule);
  const totalDeductions = roundMoney(taxAmount + otherDeductions);
  const netPay = roundMoney(grossPay - totalDeductions);

  return { grossPay, taxAmount, otherDeductions, totalDeductions, netPay };
}
