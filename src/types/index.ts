export type PayrollStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "COMPLETED";

export type Role =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "PAYROLL_ADMIN"
  | "PAYROLL_OFFICER"
  | "MANAGER"
  | "EMPLOYEE";

export type TaxType = "FLAT_RATE" | "PROGRESSIVE";

export interface SessionUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  roles: Role[];
}

export interface EmployeeProfile {
  id: string;
  userId: string;
  employeeCode: string;
  departmentId: string | null;
  jobTitle: string;
  hireDate: string;
  baseSalary: number;
  bankName: string | null;
  bankAccountNumber: string | null;
  isActive: boolean;
  user: Pick<SessionUser, "firstName" | "lastName" | "email">;
  department?: Department;
}

export interface Department {
  id: string;
  name: string;
}

export interface PayrollRun {
  id: string;
  payPeriodMonth: number;
  payPeriodYear: number;
  status: PayrollStatus;
  initiatedBy: string;
  approvedBy: string | null;
  rejectionReason: string | null;
  totalGross: number | null;
  totalDeductions: number | null;
  totalNet: number | null;
  employeeCount: number | null;
  entries?: PayrollRunEntry[];
}

export interface PayrollRunEntry {
  id: string;
  payrollRunId: string;
  employeeProfileId: string;
  baseSalary: number;
  overtime: number;
  bonus: number;
  grossPay: number;
  taxAmount: number;
  otherDeductions: number;
  totalDeductions: number;
  netPay: number;
  employee?: EmployeeProfile;
}

export interface Payslip {
  id: string;
  payrollRunId: string;
  employeeProfileId: string;
  pdfStoragePath: string | null;
  emailSent: boolean;
  emailSentAt: string | null;
  payrollRun?: PayrollRun;
}

export interface AuditLog {
  id: string;
  userId: string | null;
  action: string;
  entityType: string;
  entityId: string;
  oldValue: Record<string, unknown> | null;
  newValue: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
  user?: Pick<SessionUser, "firstName" | "lastName" | "email">;
}

export interface TaxBracket {
  min: number;
  max: number | null;
  rate: number;
}
