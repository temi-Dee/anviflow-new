import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(amount: number, currency = "NGN") {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function displayName(firstName: string, lastName: string) {
  return `${firstName} ${lastName}`.trim();
}

export function hasAnyRole(userRoles: string[], allowed: readonly string[]) {
  if (allowed.includes("*") || userRoles.includes("SUPER_ADMIN")) return true;
  return allowed.some((role) => userRoles.includes(role));
}

export function formatPayPeriod(month: number, year: number) {
  return new Date(year, month - 1, 1).toLocaleString("en-NG", { month: "long", year: "numeric" });
}
