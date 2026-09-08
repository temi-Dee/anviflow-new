export const ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "PAYROLL_ADMIN",
  "PAYROLL_OFFICER",
  "MANAGER",
  "EMPLOYEE",
] as const;

export type Role = (typeof ROLES)[number];

export const PAYROLL_STATUSES = [
  "DRAFT",
  "PENDING_APPROVAL",
  "APPROVED",
  "REJECTED",
  "COMPLETED",
] as const;

export type PayrollStatus = (typeof PAYROLL_STATUSES)[number];

export const TAX_TYPES = ["FLAT_RATE", "PROGRESSIVE"] as const;
export type TaxType = (typeof TAX_TYPES)[number];

export const PASSWORD_POLICY = {
  minLength: 8,
  uppercase: true,
  number: true,
  special: true,
} as const;

export const SESSION = {
  idleMinutes: 30,
  maxHours: 24,
} as const;

export const RATE_LIMITS = {
  loginAttempts: 5,
  loginWindowMinutes: 15,
  apiRequestsPerMinute: 100,
} as const;

export const PAGINATION = {
  defaultPage: 1,
  defaultPageSize: 20,
  maxPageSize: 100,
} as const;

export const ERROR_CODES = {
  AUTH_INVALID_CREDENTIALS: "AUTH_INVALID_CREDENTIALS",
  AUTH_ACCOUNT_LOCKED: "AUTH_ACCOUNT_LOCKED",
  AUTH_SESSION_EXPIRED: "AUTH_SESSION_EXPIRED",
  AUTH_PASSWORD_RESET_EXPIRED: "AUTH_PASSWORD_RESET_EXPIRED",
  RBAC_FORBIDDEN: "RBAC_FORBIDDEN",
  EMPLOYEE_NOT_FOUND: "EMPLOYEE_NOT_FOUND",
  EMPLOYEE_EMAIL_EXISTS: "EMPLOYEE_EMAIL_EXISTS",
  PAYROLL_RUN_EXISTS: "PAYROLL_RUN_EXISTS",
  PAYROLL_RUN_NOT_DRAFT: "PAYROLL_RUN_NOT_DRAFT",
  PAYROLL_RUN_EMPTY: "PAYROLL_RUN_EMPTY",
  PAYROLL_RUN_NOT_SUBMITTED: "PAYROLL_RUN_NOT_SUBMITTED",
  PAYROLL_RUN_ALREADY_APPROVED: "PAYROLL_RUN_ALREADY_APPROVED",
  PAYROLL_REJECTION_NO_REASON: "PAYROLL_REJECTION_NO_REASON",
  PAYSLIP_GENERATION_FAILED: "PAYSLIP_GENERATION_FAILED",
  EMAIL_DELIVERY_FAILED: "EMAIL_DELIVERY_FAILED",
  TAX_RULE_IN_USE: "TAX_RULE_IN_USE",
  SUPER_ADMIN_LAST: "SUPER_ADMIN_LAST",
  VALIDATION_ERROR: "VALIDATION_ERROR",
  INTERNAL_ERROR: "INTERNAL_ERROR",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
} as const;

export const NAV_ITEMS = [
  { name: "Dashboard", href: "/", roles: ["*"] },
  { name: "Employees", href: "/employees", roles: ["ADMIN", "SUPER_ADMIN"] },
  { name: "Payroll Runs", href: "/payroll", roles: ["PAYROLL_OFFICER", "PAYROLL_ADMIN", "ADMIN", "SUPER_ADMIN"] },
  { name: "My Payslips", href: "/payslips", roles: ["*"] },
  { name: "Departments", href: "/departments", roles: ["ADMIN", "PAYROLL_ADMIN", "PAYROLL_OFFICER"] },
  { name: "Tax Rules", href: "/tax-rules", roles: ["PAYROLL_ADMIN"] },
  { name: "Users", href: "/users", roles: ["SUPER_ADMIN"] },
  { name: "Audit Log", href: "/audit-log", roles: ["SUPER_ADMIN"] },
] as const;
