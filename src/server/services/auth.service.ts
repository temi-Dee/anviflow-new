import "server-only";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { RATE_LIMITS } from "@/lib/constants";
import { createResetToken, hashToken } from "@/lib/crypto-token";
import { sendMail } from "@/lib/email";
import { passwordSchema } from "@/lib/validations/auth";
import type { Role, SessionUser } from "@/types";

function toSessionUser(user: {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  assignedRoles: Array<{ role: Role }>;
}): SessionUser {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    isActive: user.isActive,
    roles: user.assignedRoles.map((item) => item.role),
  };
}

export async function authenticate(email: string, password: string): Promise<SessionUser> {
  const normalized = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: normalized },
    include: { assignedRoles: true },
  });

  if (!user || !user.isActive) {
    throw new AppError("AUTH_INVALID_CREDENTIALS", "Invalid email or password", 401);
  }

  if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    throw new AppError("AUTH_ACCOUNT_LOCKED", "Account locked. Try again in 15 minutes.", 429);
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    const attempts = user.failedLoginAttempts + 1;
    const locked = attempts >= RATE_LIMITS.loginAttempts;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: attempts,
        lockedUntil: locked
          ? new Date(Date.now() + RATE_LIMITS.loginWindowMinutes * 60 * 1000)
          : user.lockedUntil,
      },
    });

    if (locked) {
      throw new AppError("AUTH_ACCOUNT_LOCKED", "Account locked. Try again in 15 minutes.", 429);
    }

    throw new AppError("AUTH_INVALID_CREDENTIALS", "Invalid email or password", 401);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { failedLoginAttempts: 0, lockedUntil: null },
  });

  return toSessionUser(user);
}

export async function requestPasswordReset(email: string) {
  const normalized = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalized, isActive: true } });

  if (user) {
    await prisma.passwordReset.deleteMany({ where: { userId: user.id } });
    const { raw, tokenHash } = createResetToken();
    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const resetUrl = `${appUrl}/reset-password?token=${raw}`;
    await sendMail({
      to: user.email,
      subject: "Reset your AnviFlow password",
      html: `<p>Use this link within one hour to set a new password:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
    });
  }

  return { sent: true };
}

export async function resetPassword(token: string, password: string) {
  passwordSchema.parse(password);
  const tokenHash = hashToken(token);
  const record = await prisma.passwordReset.findFirst({
    where: { tokenHash },
    include: { user: true },
  });

  if (!record || record.expiresAt.getTime() < Date.now()) {
    throw new AppError("AUTH_PASSWORD_RESET_EXPIRED", "Reset link expired. Request a new one.", 400);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash, failedLoginAttempts: 0, lockedUntil: null },
    }),
    prisma.passwordReset.deleteMany({ where: { userId: record.userId } }),
  ]);

  return { reset: true };
}
