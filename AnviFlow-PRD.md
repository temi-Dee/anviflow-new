# Product Requirements Document — AnviFlow

## 1. Product Name

**AnviFlow**

A payroll and payslip management system for medium-sized companies (51–500 employees).

---

## 2. Problem

Payroll in most mid-size companies is run manually through spreadsheets or fragmented tools. This creates three core pain points:

- **Manual payslip generation** — Creating and distributing payslips each month is time-consuming, error-prone, and lacks a consistent format.
- **No audit trail** — When salary data is edited in spreadsheets, there is no record of who changed what, when, or why. This creates compliance and accountability gaps.
- **Delayed access for employees** — Employees cannot self-serve to view or download their payslips; they must email HR or wait for physical copies.

---

## 3. Target User

| Role | Description |
|---|---|
| **Super Admin** | Full system access. Manages roles, users, system settings. |
| **Admin** | Company-level access. Manages employees, runs payroll, approves or rejects. |
| **Payroll Admin** | Oversees payroll runs and approval workflow. |
| **Payroll Officer** | Prepares and submits payroll for approval. Cannot finalize. |
| **Manager** | Views team data only. No salary detail access beyond approved payslips. |
| **Employee** | Logs in to view and download their own payslips only. |

---

## 4. Core Features

| Feature | Description |
|---|---|
| **Employee Management** | CRUD operations for employee records (name, department, salary structure, bank details). |
| **Monthly Payroll Run** | Payroll Officer initiates a monthly run. System calculates gross pay, deductions (tax, overtime, bonuses), and net pay. |
| **2-Step Approval Workflow** | Payroll Officer submits → Admin reviews → approves/rejects. Only approved payroll is finalized. |
| **PDF Payslip Generation** | System auto-generates a standardized PDF payslip per employee per month. |
| **Email Payslip Delivery** | Approved payslips are sent to employee email addresses automatically. |
| **Employee Self-Service Portal** | Employees log in (email + password) and see only their own payslip history and current payslip. |
| **Role-Based Access Control** | Each role has defined permissions. Salary data never leaks across roles or employees. |
| **Audit Trail** | Every payroll action (create, edit, approve, reject) is logged with timestamp, user, and details. |

---

## 5. User Stories

### Super Admin
1. As a Super Admin, I can create and assign roles to users so access is properly controlled.
2. As a Super Admin, I can view the full audit log so I can track all system activity.

### Admin
3. As an Admin, I can add, edit, and deactivate employee records.
4. As an Admin, I can review a submitted payroll run and approve or reject it with comments.
5. As an Admin, I can view department-level payroll summaries (not individual salary breakdowns unless assigned).

### Payroll Admin
6. As a Payroll Admin, I can configure tax rules and deduction formulas for the company.
7. As a Payroll Admin, I can monitor the status of ongoing payroll runs across departments.

### Payroll Officer
8. As a Payroll Officer, I can initiate a new monthly payroll run.
9. As a Payroll Officer, I can input or import salary components (base, overtime, bonus) per employee.
10. As a Payroll Officer, I can submit a completed payroll run for Admin approval.
11. As a Payroll Officer, I cannot finalize or approve payroll — only submit.

### Employee
12. As an Employee, I can log in securely and see only my own payslips.
13. As an Employee, I can download my payslip as a PDF.
14. As an Employee, I can view my payslip history (past months).

---

## 6. Out of Scope (MVP)

- Time tracking / attendance system
- Recruitment or onboarding workflows
- Performance management
- Mobile application (web-only for MVP)
- General ledger or full accounting integration
- Benefits administration (insurance, retirement plans)
- Multi-currency support
- Leave deduction tracking

---

## 7. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (React) |
| Backend | Next.js API Routes / Server Actions |
| Database | PostgreSQL |
| PDF Generation | `react-pdf` or `puppeteer` |
| Email | SMTP integration (e.g., Resend, Nodemailer) |
| Auth | NextAuth.js or Clerk |
| Deployment | Vercel + Supabase/Neon (PostgreSQL hosting) |

---

## 8. Success Metrics

| Metric | Target |
|---|---|
| **Payroll error rate** | Reduce to < 1% within 3 months of use |
| **Processing time** | Monthly payroll completed in < 2 business days (vs. 5+ manually) |
| **Audit trail coverage** | 100% of payroll actions logged |
| **Employee self-service adoption** | 80%+ employees view payslips via portal (vs. email requests) |
| **Payslip delivery** | 100% of approved payslips sent via email within 1 hour of approval |

---

## 9. Definition of Done

- [ ] All 6 role types are implemented with correct permission boundaries
- [ ] A payroll Officer can run a full monthly payroll cycle (input → calculate → submit → approve → finalize)
- [ ] Approved payroll generates PDF payslips for all employees in the run
- [ ] Payslips are automatically emailed to employees upon approval
- [ ] Employees can log in and view/download only their own payslips
- [ ] Salary data is not visible to unauthorized roles (verified via manual QA per role)
- [ ] Full audit trail exists for every payroll action
- [ ] No critical or high-severity bugs in production
- [ ] Core user stories (1–14) are passing in QA
