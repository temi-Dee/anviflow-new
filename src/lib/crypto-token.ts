import { createHash, randomBytes } from "node:crypto";

export function hashToken(raw: string) {
  return createHash("sha256").update(raw).digest("hex");
}

export function createResetToken() {
  const raw = randomBytes(32).toString("hex");
  return { raw, tokenHash: hashToken(raw) };
}

export function money(value: { toString(): string } | number | string | null | undefined) {
  if (value == null) return null;
  return Number(value);
}
