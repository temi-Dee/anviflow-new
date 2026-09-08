import { describe, expect, it } from "vitest";
import { calculatePay, calculateTax } from "@/lib/payroll-calc";

describe("calculatePay", () => {
  it("adds overtime and bonus into gross, then subtracts tax and other deductions", () => {
    const result = calculatePay(
      { baseSalary: 1000, overtime: 100, bonus: 50, otherDeductions: 20 },
      { type: "FLAT_RATE", rate: 0.1 },
    );

    expect(result.grossPay).toBe(1150);
    expect(result.taxAmount).toBe(115);
    expect(result.totalDeductions).toBe(135);
    expect(result.netPay).toBe(1015);
  });
});

describe("calculateTax", () => {
  it("applies progressive brackets without taxing below the first min", () => {
    const tax = calculateTax(1200, {
      type: "PROGRESSIVE",
      brackets: [
        { min: 0, max: 1000, rate: 0.05 },
        { min: 1000, max: null, rate: 0.1 },
      ],
    });

    expect(tax).toBe(70);
  });
});
