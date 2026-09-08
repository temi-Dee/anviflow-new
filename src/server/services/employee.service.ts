import "server-only";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { encrypt, decrypt } from "@/lib/encryption";
import { money } from "@/lib/crypto-token";
import { writeAudit } from "@/server/services/audit.service";
import type { CreateEmployeeInput, UpdateEmployeeInput } from "@/lib/validations/employee";
import type { SessionUser } from "@/types";

type DbClient = typeof prisma;

function maskAccount(value: string | null) {
  if (!value) return null;
  const digits = value.replace(/\D/g, "");
  if (digits.length < 4) return "****";
  return `****${digits.slice(-4)}`;
}

function safeDecrypt(value: string | null) {
  if (!value) return null;
  try {
    return decrypt(value);
  } catch {
    return null;
  }
}

function serialize(
  profile: {
    id: string;
    userId: string;
    employeeCode: string;
    departmentId: string | null;
    jobTitle: string;
    hireDate: Date;
    baseSalary: { toString(): string };
    bankName: string | null;
    bankAccountNumber: string | null;
    bankRoutingNumber: string | null;
    isActive: boolean;
    user: { firstName: string; lastName: string; email: string };
    department: { id: string; name: string } | null;
  },
  viewer: SessionUser,
  revealSensitive: boolean,
) {
  const isHrAdmin = viewer.roles.includes("ADMIN") || viewer.roles.includes("SUPER_ADMIN");
  const canSeeSalary = isHrAdmin || viewer.roles.includes("PAYROLL_OFFICER");
  const account = revealSensitive ? safeDecrypt(profile.bankAccountNumber) : maskAccount(safeDecrypt(profile.bankAccountNumber));
  const routing = revealSensitive ? safeDecrypt(profile.bankRoutingNumber) : null;

  return {
    id: profile.id,
    userId: profile.userId,
    employeeCode: profile.employeeCode,
    departmentId: profile.departmentId,
    jobTitle: profile.jobTitle,
    hireDate: profile.hireDate.toISOString().slice(0, 10),
    baseSalary: canSeeSalary ? money(profile.baseSalary) : null,
    bankName: profile.bankName,
    bankAccountNumber: isHrAdmin ? account : null,
    bankRoutingNumber: isHrAdmin ? routing : null,
    isActive: profile.isActive,
    user: profile.user,
    department: profile.department ?? undefined,
  };
}

const include = {
  user: { select: { firstName: true, lastName: true, email: true } },
  department: true,
};

type EmployeeRecord = Parameters<typeof serialize>[0];

export const employeeService = {
  async list(viewer: SessionUser) {
    const records = (await prisma.employeeProfile.findMany({
      where: { isActive: true },
      include,
      orderBy: { employeeCode: "asc" },
    })) as EmployeeRecord[];
    return records.map((record) => serialize(record, viewer, false));
  },

  async getById(id: string, viewer: SessionUser) {
    const record = await prisma.employeeProfile.findUnique({ where: { id }, include });
    if (!record) {
      throw new AppError("EMPLOYEE_NOT_FOUND", "Employee not found.", 404);
    }
    return serialize(
      record,
      viewer,
      viewer.roles.includes("ADMIN") || viewer.roles.includes("SUPER_ADMIN"),
    );
  },

  async create(input: CreateEmployeeInput, viewer: SessionUser) {
    const existing = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
    if (existing) {
      throw new AppError("EMPLOYEE_EMAIL_EXISTS", "An employee with this email already exists.", 409);
    }

    const temporaryPassword = `Emp-${nanoid(8)}!A1`;
    const passwordHash = await bcrypt.hash(temporaryPassword, 12);

    const created = await prisma.$transaction(async (rawTx) => {
      const tx = rawTx as DbClient;
      const user = await tx.user.create({
        data: {
          email: input.email.trim().toLowerCase(),
          passwordHash,
          firstName: input.firstName.trim(),
          lastName: input.lastName.trim(),
          assignedRoles: { create: { role: "EMPLOYEE", assignedBy: viewer.id } },
        },
      });

      return tx.employeeProfile.create({
        data: {
          userId: user.id,
          employeeCode: input.employeeCode.trim().toUpperCase(),
          departmentId: input.departmentId ?? null,
          jobTitle: input.jobTitle.trim(),
          hireDate: new Date(input.hireDate),
          baseSalary: input.baseSalary.toFixed(2),
          bankName: input.bankName?.trim() || null,
          bankAccountNumber: input.bankAccountNumber ? encrypt(input.bankAccountNumber) : null,
          bankRoutingNumber: input.bankRoutingNumber ? encrypt(input.bankRoutingNumber) : null,
        },
        include,
      });
    });

    await writeAudit({
      user: viewer,
      action: "EMPLOYEE_CREATE",
      entityType: "EmployeeProfile",
      entityId: created.id,
      newValue: { employeeCode: created.employeeCode, email: created.user.email },
    });

    return { ...serialize(created, viewer, true), temporaryPassword };
  },

  async update(id: string, input: UpdateEmployeeInput, viewer: SessionUser) {
    const current = await prisma.employeeProfile.findUnique({ where: { id }, include: { user: true } });
    if (!current) {
      throw new AppError("EMPLOYEE_NOT_FOUND", "Employee not found.", 404);
    }

    const updated = await prisma.$transaction(async (rawTx) => {
      const tx = rawTx as DbClient;
      if (input.firstName || input.lastName || input.email) {
        await tx.user.update({
          where: { id: current.userId },
          data: {
            firstName: input.firstName?.trim(),
            lastName: input.lastName?.trim(),
            email: input.email?.trim().toLowerCase(),
          },
        });
      }

      return tx.employeeProfile.update({
        where: { id },
        data: {
          employeeCode: input.employeeCode?.trim().toUpperCase(),
          departmentId: input.departmentId === undefined ? undefined : input.departmentId,
          jobTitle: input.jobTitle?.trim(),
          hireDate: input.hireDate ? new Date(input.hireDate) : undefined,
          baseSalary: input.baseSalary != null ? input.baseSalary.toFixed(2) : undefined,
          bankName: input.bankName === undefined ? undefined : input.bankName.trim() || null,
          bankAccountNumber:
            input.bankAccountNumber === undefined
              ? undefined
              : input.bankAccountNumber
                ? encrypt(input.bankAccountNumber)
                : null,
          bankRoutingNumber:
            input.bankRoutingNumber === undefined
              ? undefined
              : input.bankRoutingNumber
                ? encrypt(input.bankRoutingNumber)
                : null,
        },
        include,
      });
    });

    await writeAudit({
      user: viewer,
      action: "EMPLOYEE_UPDATE",
      entityType: "EmployeeProfile",
      entityId: id,
      oldValue: { jobTitle: current.jobTitle, employeeCode: current.employeeCode },
      newValue: { jobTitle: updated.jobTitle, employeeCode: updated.employeeCode },
    });

    return serialize(updated, viewer, true);
  },

  async deactivate(id: string, viewer: SessionUser) {
    const current = await prisma.employeeProfile.findUnique({ where: { id } });
    if (!current) {
      throw new AppError("EMPLOYEE_NOT_FOUND", "Employee not found.", 404);
    }

    const updated = await prisma.$transaction([
      prisma.employeeProfile.update({ where: { id }, data: { isActive: false }, include }),
      prisma.user.update({ where: { id: current.userId }, data: { isActive: false } }),
    ]);

    await writeAudit({
      user: viewer,
      action: "EMPLOYEE_DEACTIVATE",
      entityType: "EmployeeProfile",
      entityId: id,
    });

    return serialize(updated[0], viewer, false);
  },
};
