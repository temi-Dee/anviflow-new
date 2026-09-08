import "server-only";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { calculatePay } from "@/lib/payroll-calc";
import { money } from "@/lib/crypto-token";
import { writeAudit } from "@/server/services/audit.service";
import type { CreatePayrollRunInput, UpdateEntriesInput } from "@/lib/validations/payroll";
import type { SessionUser, TaxBracket } from "@/types";

type DbClient = typeof prisma;

function periodLabel(month: number, year: number) {
  return `${year}-${String(month).padStart(2, "0")}`;
}

function isFuturePeriod(month: number, year: number) {
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month > now.getMonth() + 1);
}

async function getActiveTaxRule() {
  const rule = await prisma.taxRule.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });
  if (!rule) return null;
  return {
    id: rule.id,
    type: rule.type,
    rate: money(rule.rate),
    brackets: (rule.brackets as TaxBracket[] | null) ?? null,
  };
}

function serializeRun(run: {
  id: string;
  payPeriodMonth: number;
  payPeriodYear: number;
  status: string;
  initiatedBy: string;
  approvedBy: string | null;
  rejectionReason: string | null;
  totalGross: { toString(): string } | null;
  totalDeductions: { toString(): string } | null;
  totalNet: { toString(): string } | null;
  employeeCount: number | null;
  updatedAt: Date;
  initiator?: { firstName: string; lastName: string; email: string };
  approver?: { firstName: string; lastName: string; email: string } | null;
  entries?: Array<{
    id: string;
    payrollRunId: string;
    employeeProfileId: string;
    baseSalary: { toString(): string };
    overtime: { toString(): string };
    bonus: { toString(): string };
    grossPay: { toString(): string };
    taxAmount: { toString(): string };
    otherDeductions: { toString(): string };
    totalDeductions: { toString(): string };
    netPay: { toString(): string };
    employeeProfile?: {
      employeeCode: string;
      jobTitle: string;
      user: { firstName: string; lastName: string; email: string };
      department: { name: string } | null;
    };
  }>;
}) {
  return {
    id: run.id,
    payPeriodMonth: run.payPeriodMonth,
    payPeriodYear: run.payPeriodYear,
    status: run.status,
    initiatedBy: run.initiatedBy,
    approvedBy: run.approvedBy,
    rejectionReason: run.rejectionReason,
    totalGross: money(run.totalGross),
    totalDeductions: money(run.totalDeductions),
    totalNet: money(run.totalNet),
    employeeCount: run.employeeCount,
    updatedAt: run.updatedAt.toISOString(),
    period: periodLabel(run.payPeriodMonth, run.payPeriodYear),
    initiator: run.initiator,
    approver: run.approver,
    entries: run.entries?.map((entry) => ({
      id: entry.id,
      payrollRunId: entry.payrollRunId,
      employeeProfileId: entry.employeeProfileId,
      baseSalary: money(entry.baseSalary) ?? 0,
      overtime: money(entry.overtime) ?? 0,
      bonus: money(entry.bonus) ?? 0,
      grossPay: money(entry.grossPay) ?? 0,
      taxAmount: money(entry.taxAmount) ?? 0,
      otherDeductions: money(entry.otherDeductions) ?? 0,
      totalDeductions: money(entry.totalDeductions) ?? 0,
      netPay: money(entry.netPay) ?? 0,
      employee: entry.employeeProfile
        ? {
            employeeCode: entry.employeeProfile.employeeCode,
            jobTitle: entry.employeeProfile.jobTitle,
            department: entry.employeeProfile.department?.name ?? null,
            user: entry.employeeProfile.user,
          }
        : undefined,
    })),
  };
}

type RunRecord = Parameters<typeof serializeRun>[0];
type PayrollEntryRow = {
  id: string;
  employeeProfileId: string;
  baseSalary: { toString(): string };
  otherDeductions: { toString(): string };
  grossPay: { toString(): string };
  taxAmount: { toString(): string };
  totalDeductions: { toString(): string };
  netPay: { toString(): string };
};
type EmployeePayRow = {
  id: string;
  baseSalary: { toString(): string };
};

const entryInclude = {
  employeeProfile: {
    include: {
      user: { select: { firstName: true, lastName: true, email: true } },
      department: true,
    },
  },
};

const runInclude = {
  initiator: { select: { firstName: true, lastName: true, email: true } },
  approver: { select: { firstName: true, lastName: true, email: true } },
  entries: { include: entryInclude, orderBy: { createdAt: "asc" as const } },
};

export const payrollService = {
  async list() {
    const runs = (await prisma.payrollRun.findMany({
      include: {
        initiator: { select: { firstName: true, lastName: true, email: true } },
        approver: { select: { firstName: true, lastName: true, email: true } },
      },
      orderBy: [{ payPeriodYear: "desc" }, { payPeriodMonth: "desc" }],
    })) as RunRecord[];
    return runs.map((run) => serializeRun(run));
  },

  async getById(id: string) {
    const run = await prisma.payrollRun.findUnique({ where: { id }, include: runInclude });
    if (!run) {
      throw new AppError("PAYROLL_RUN_NOT_SUBMITTED", "Payroll run not found.", 404);
    }
    return serializeRun(run);
  },

  async create(input: CreatePayrollRunInput, viewer: SessionUser) {
    if (isFuturePeriod(input.payPeriodMonth, input.payPeriodYear)) {
      throw new AppError("VALIDATION_ERROR", "Payroll runs cannot be created for future months.", 400);
    }

    const existing = await prisma.payrollRun.findUnique({
      where: {
        payPeriodMonth_payPeriodYear: {
          payPeriodMonth: input.payPeriodMonth,
          payPeriodYear: input.payPeriodYear,
        },
      },
    });
    if (existing) {
      throw new AppError("PAYROLL_RUN_EXISTS", "A payroll run already exists for this period.", 409, {
        id: existing.id,
        status: existing.status,
      });
    }

    const taxRule = await getActiveTaxRule();
    const employees = (await prisma.employeeProfile.findMany({
      where: { isActive: true },
      select: { id: true, baseSalary: true },
    })) as unknown as EmployeePayRow[];

    const created = await prisma.$transaction(async (rawTx) => {
      const tx = rawTx as DbClient;
      const run = await tx.payrollRun.create({
        data: {
          payPeriodMonth: input.payPeriodMonth,
          payPeriodYear: input.payPeriodYear,
          initiatedBy: viewer.id,
          employeeCount: employees.length,
        },
      });

      if (employees.length > 0) {
        await tx.payrollRunEntry.createMany({
          data: employees.map((employee) => {
            const baseSalary = Number(employee.baseSalary);
            const pay = calculatePay({ baseSalary }, taxRule);
            return {
              payrollRunId: run.id,
              employeeProfileId: employee.id,
              baseSalary: baseSalary.toFixed(2),
              overtime: "0.00",
              bonus: "0.00",
              grossPay: pay.grossPay.toFixed(2),
              taxRuleId: taxRule?.id,
              taxAmount: pay.taxAmount.toFixed(2),
              otherDeductions: "0.00",
              totalDeductions: pay.totalDeductions.toFixed(2),
              netPay: pay.netPay.toFixed(2),
            };
          }),
        });
      }

      return tx.payrollRun.findUniqueOrThrow({ where: { id: run.id }, include: runInclude });
    });

    await writeAudit({
      user: viewer,
      action: "PAYROLL_CREATE",
      entityType: "PayrollRun",
      entityId: created.id,
      newValue: { period: periodLabel(input.payPeriodMonth, input.payPeriodYear) },
    });

    return serializeRun(created);
  },

  async updateEntries(id: string, input: UpdateEntriesInput, viewer: SessionUser) {
    const run = (await prisma.payrollRun.findUnique({
      where: { id },
      include: { entries: true },
    })) as { status: string; entries: PayrollEntryRow[] } | null;
    if (!run) {
      throw new AppError("PAYROLL_RUN_NOT_SUBMITTED", "Payroll run not found.", 404);
    }
    if (run.status !== "DRAFT") {
      throw new AppError("PAYROLL_RUN_NOT_DRAFT", "Only draft payroll runs can be edited.", 400);
    }

    const taxRule = await getActiveTaxRule();
    for (const item of input.entries) {
      if (!run.entries.some((entry) => entry.employeeProfileId === item.employeeProfileId)) {
        throw new AppError("EMPLOYEE_NOT_FOUND", "Employee is not in this payroll run.", 404);
      }
    }
    const byId = new Map(run.entries.map((entry) => [entry.employeeProfileId, entry]));

    await prisma.$transaction(
      input.entries.map((item) => {
        const current = byId.get(item.employeeProfileId);
        if (!current) {
          throw new AppError("EMPLOYEE_NOT_FOUND", "Employee is not in this payroll run.", 404);
        }
        const pay = calculatePay(
          {
            baseSalary: Number(current.baseSalary),
            overtime: item.overtime,
            bonus: item.bonus,
            otherDeductions: item.otherDeductions ?? Number(current.otherDeductions),
          },
          taxRule,
        );
        return prisma.payrollRunEntry.update({
          where: { id: current.id },
          data: {
            overtime: item.overtime.toFixed(2),
            bonus: item.bonus.toFixed(2),
            otherDeductions: (item.otherDeductions ?? Number(current.otherDeductions)).toFixed(2),
            grossPay: pay.grossPay.toFixed(2),
            taxRuleId: taxRule?.id,
            taxAmount: pay.taxAmount.toFixed(2),
            totalDeductions: pay.totalDeductions.toFixed(2),
            netPay: pay.netPay.toFixed(2),
          },
        });
      }),
    );

    const updated = await prisma.payrollRun.update({
      where: { id },
      data: { updatedAt: new Date() },
      include: runInclude,
    });

    await writeAudit({
      user: viewer,
      action: "PAYROLL_UPDATE_ENTRIES",
      entityType: "PayrollRun",
      entityId: id,
    });

    return serializeRun(updated);
  },

  async submit(id: string, viewer: SessionUser) {
    const run = (await prisma.payrollRun.findUnique({
      where: { id },
      include: { entries: true },
    })) as { status: string; entries: PayrollEntryRow[] } | null;
    if (!run) {
      throw new AppError("PAYROLL_RUN_NOT_SUBMITTED", "Payroll run not found.", 404);
    }
    if (run.status !== "DRAFT") {
      throw new AppError("PAYROLL_RUN_NOT_DRAFT", "Only draft payroll runs can be submitted.", 400);
    }
    if (run.entries.length === 0) {
      throw new AppError("PAYROLL_RUN_EMPTY", "Payroll run must include at least one employee.", 400);
    }

    const totalGross = run.entries.reduce((sum, entry) => sum + Number(entry.grossPay), 0);
    const totalDeductions = run.entries.reduce((sum, entry) => sum + Number(entry.totalDeductions), 0);
    const totalNet = run.entries.reduce((sum, entry) => sum + Number(entry.netPay), 0);

    const updated = await prisma.payrollRun.update({
      where: { id },
      data: {
        status: "PENDING_APPROVAL",
        totalGross: totalGross.toFixed(2),
        totalDeductions: totalDeductions.toFixed(2),
        totalNet: totalNet.toFixed(2),
        employeeCount: run.entries.length,
        rejectionReason: null,
      },
      include: runInclude,
    });

    await writeAudit({
      user: viewer,
      action: "PAYROLL_SUBMIT",
      entityType: "PayrollRun",
      entityId: id,
      newValue: { status: "PENDING_APPROVAL", totalNet },
    });

    return serializeRun(updated);
  },

  async approve(id: string, viewer: SessionUser) {
    const run = (await prisma.payrollRun.findUnique({
      where: { id },
      include: { entries: true },
    })) as { id: string; status: string; entries: PayrollEntryRow[] } | null;
    if (!run) {
      throw new AppError("PAYROLL_RUN_NOT_SUBMITTED", "Payroll run not found.", 404);
    }
    if (run.status !== "PENDING_APPROVAL") {
      throw new AppError("PAYROLL_RUN_NOT_SUBMITTED", "Payroll run must be submitted before approval.", 400);
    }

    const updated = await prisma.$transaction(async (rawTx) => {
      const tx = rawTx as DbClient;
      await tx.payslip.createMany({
        data: run.entries.map((entry) => ({
          payrollRunId: run.id,
          employeeProfileId: entry.employeeProfileId,
        })),
        skipDuplicates: true,
      });

      return tx.payrollRun.update({
        where: { id },
        data: {
          status: "COMPLETED",
          approvedBy: viewer.id,
        },
        include: runInclude,
      });
    });

    await writeAudit({
      user: viewer,
      action: "PAYROLL_APPROVE",
      entityType: "PayrollRun",
      entityId: id,
      newValue: { status: "COMPLETED" },
    });

    return serializeRun(updated);
  },

  async reject(id: string, reason: string, viewer: SessionUser) {
    const run = await prisma.payrollRun.findUnique({ where: { id } });
    if (!run) {
      throw new AppError("PAYROLL_RUN_NOT_SUBMITTED", "Payroll run not found.", 404);
    }
    if (run.status !== "PENDING_APPROVAL") {
      throw new AppError("PAYROLL_RUN_ALREADY_APPROVED", "Only submitted payroll runs can be rejected.", 400);
    }

    const updated = await prisma.payrollRun.update({
      where: { id },
      data: {
        status: "REJECTED",
        rejectionReason: reason,
      },
      include: runInclude,
    });

    await writeAudit({
      user: viewer,
      action: "PAYROLL_REJECT",
      entityType: "PayrollRun",
      entityId: id,
      newValue: { status: "REJECTED", reason },
    });

    return serializeRun(updated);
  },

  async reopen(id: string, viewer: SessionUser) {
    const run = await prisma.payrollRun.findUnique({ where: { id } });
    if (!run) {
      throw new AppError("PAYROLL_RUN_NOT_SUBMITTED", "Payroll run not found.", 404);
    }
    if (run.status !== "REJECTED") {
      throw new AppError("PAYROLL_RUN_NOT_DRAFT", "Only rejected payroll runs can be reopened.", 400);
    }

    const updated = await prisma.payrollRun.update({
      where: { id },
      data: { status: "DRAFT" },
      include: runInclude,
    });

    await writeAudit({
      user: viewer,
      action: "PAYROLL_REOPEN",
      entityType: "PayrollRun",
      entityId: id,
      newValue: { status: "DRAFT" },
    });

    return serializeRun(updated);
  },
};
