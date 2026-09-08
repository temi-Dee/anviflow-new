# AnviFlow — Technical Specification (MVP)

> Based on: AnviFlow-PRD.md
> Version: 1.0
> Date: 2026-09-07

---

## Table of Contents

1. [Application Requirements](#1-application-requirements)
2. [External Services](#2-external-services)
3. [User Flows](#3-user-flows)
4. [Data Entities](#4-data-entities)
5. [Database Requirements](#5-database-requirements)
6. [Authentication + APIs](#6-authentication--apis)
7. [Edge Cases](#7-edge-cases)
8. [Error States](#8-error-states)
9. [Security Considerations](#9-security-considerations)
10. [Testing Requirements](#10-testing-requirements)
11. [Open Questions](#11-open-questions)

---

## 1. Application Requirements

### 1.1 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | System supports 6 role types with enforced permission boundaries | P0 |
| FR-02 | Admin can create, read, update, deactivate (soft delete) employee records | P0 |
| FR-03 | Employee records include: name, email, department, job title, salary structure, bank details | P0 |
| FR-04 | Payroll Officer can initiate a monthly payroll run for a given pay period | P0 |
| FR-05 | Payroll Officer can input/import salary components: base salary, overtime, bonus per employee | P0 |
| FR-06 | System calculates gross pay, configured deductions (tax, etc.), and net pay automatically | P0 |
| FR-07 | Payroll Officer submits completed payroll run to Admin for approval | P0 |
| FR-08 | Admin can approve or reject a payroll run with mandatory comments on rejection | P0 |
| FR-09 | Only approved payroll runs generate payslips and trigger email delivery | P0 |
| FR-10 | System generates PDF payslip per employee per approved payroll run | P0 |
| FR-11 | System sends payslip PDF to employee email automatically upon approval | P0 |
| FR-12 | Employee can log in and view only their own payslips | P0 |
| FR-13 | Employee can download their payslip as PDF | P0 |
| FR-14 | Employee can view payslip history (all past months) | P0 |
| FR-15 | Full audit trail logs every payroll action with timestamp, actor, action type, and payload | P0 |
| FR-16 | Super Admin can manage user accounts and assign roles | P0 |
| FR-17 | Super Admin can view the complete audit log | P0 |
| FR-18 | Payroll Admin can configure tax rules and deduction formulas | P1 |
| FR-19 | Payroll Admin can monitor payroll run status across departments | P1 |
| FR-20 | Admin can view department-level payroll summaries (aggregated, no individual salary) | P1 |

### 1.2 Non-Functional Requirements

| ID | Requirement | Target |
|---|---|---|
| NFR-01 | Page load time (initial) | < 2 seconds |
| NFR-02 | API response time (p95) | < 500ms |
| NFR-03 | System availability | 99.5% uptime |
| NFR-04 | Data backup frequency | Daily automated |
| NFR-05 | Audit log retention | 7 years minimum |
| NFR-06 | Password policy | Min 8 chars, 1 uppercase, 1 number, 1 special char |
| NFR-07 | Session timeout | 30 minutes of inactivity |
| NFR-08 | PDF generation time per payslip | < 3 seconds |
| NFR-09 | Email delivery SLA (post-approval) | < 1 hour for full batch |

### 1.3 Role Permission Matrix

| Action | Super Admin | Admin | Payroll Admin | Payroll Officer | Manager | Employee |
|---|---|---|---|---|---|---|
| Manage users/roles | Yes | No | No | No | No | No |
| View audit log | Yes (full) | No | No | No | No | No |
| CRUD employees | No | Yes | No | No | No | No |
| View department summary | No | Yes | Yes | No | No | No |
| Configure tax rules | No | No | Yes | No | No | No |
| Monitor payroll status | No | Yes | Yes | No | No | No |
| Initiate payroll run | No | No | No | Yes | No | No |
| Input salary components | No | No | No | Yes | No | No |
| Submit payroll for approval | No | No | No | Yes | No | No |
| Approve/reject payroll | No | Yes | No | No | No | No |
| Finalize approved payroll | No (auto) | Yes (auto) | No | No | No | No |
| View own payslips | Yes (own) | Yes (own) | Yes (own) | Yes (own) | Yes (own) | Yes (own) |
| View others' payslips | No | No | No | No | No | No |
| Download own payslip PDF | Yes | Yes | Yes | Yes | Yes | Yes |
| View team data | No | No | No | No | Yes (limited) | No |

---

## 2. External Services

| Service | Purpose | Provider Options | Notes |
|---|---|---|---|
| **Email Delivery** | Send payslip PDFs to employees | Resend, SendGrid, Nodemailer (SMTP) | Must support attachments (PDF). Resend preferred for simplicity. |
| **PDF Generation** | Generate payslip PDFs | `react-pdf` (recommended), `puppeteer`, `pdf-lib` | `react-pdf` avoids headless browser overhead. |
| **Authentication** | User login, session management | NextAuth.js (Auth.js), Clerk | Must support email+password. Consider password reset flow. |
| **Database Hosting** | PostgreSQL hosting | Supabase, Neon, Railway | Supabase provides auth + DB in one. Neon is simpler for DB-only. |
| **File Storage** | Store generated PDF payslips | Supabase Storage, S3, Vercel Blob | PDFs should be stored for re-download. Not just sent via email. |
| **Cron/Scheduler** | Trigger scheduled tasks (if any) | Vercel Cron, node-cron | For MVP: likely not needed. Payroll runs are manually initiated. |

---

## 3. User Flows

### 3.1 Employee Onboarding (Admin)

```
Admin logs in
  → Navigates to Employee Management
  → Clicks "Add Employee"
  → Fills form: name, email, department, job title, salary structure, bank details
  → Submits
  → System creates employee record
  → System creates user account with "Employee" role
  → System sends invite email with temporary password / magic link
  → Employee logs in for first time
  → Employee sets new password
  → Employee lands on self-service dashboard
```

### 3.2 Monthly Payroll Run

```
Payroll Officer logs in
  → Navigates to Payroll Runs
  → Clicks "New Payroll Run"
  → Selects pay period (month/year)
  → System creates draft payroll run (status: DRAFT)
  → Payroll Officer adds/imports salary components per employee:
      - Base salary (pulled from employee record)
      - Overtime amount
      - Bonus amount
  → System calculates per employee:
      - Gross pay = Base + Overtime + Bonus
      - Deductions = Tax rule applied (configurable)
      - Net pay = Gross - Deductions
  → Payroll Officer reviews summary table
  → Payroll Officer clicks "Submit for Approval"
  → Status changes: DRAFT → PENDING_APPROVAL
  → Admin receives notification (in-app or email)
```

### 3.3 Payroll Approval

```
Admin logs in
  → Sees pending payroll run in dashboard
  → Clicks to review
  → Views line-item breakdown per employee (full salary detail visible to Admin)
  → Admin reviews totals and individual entries
  → Option A: Approves
      → Admin clicks "Approve"
      → Status: PENDING_APPROVAL → APPROVED
      → System triggers payslip generation (all employees in run)
      → System generates PDF per employee
      → System stores PDFs in file storage
      → System sends email with PDF attached to each employee
      → Status: APPROVED → COMPLETED
  → Option B: Rejects
      → Admin clicks "Reject"
      → Admin enters mandatory rejection reason
      → Status: PENDING_APPROVAL → REJECTED
      → Payroll Officer receives notification
      → Payroll Officer edits and resubmits (back to DRAFT)
```

### 3.4 Employee Views Payslip

```
Employee logs in
  → Lands on dashboard showing list of payslips (month, year, status)
  → Clicks on a payslip
  → Views payslip detail (formatted view matching PDF layout)
  → Clicks "Download PDF"
  → Browser downloads payslip PDF
  → Employee can also view history (past months)
```

### 3.5 Super Admin Manages Users

```
Super Admin logs in
  → Navigates to User Management
  → Views list of all users with their roles
  → Can create new user
  → Can assign/change role
  → Can deactivate user (soft delete)
  → All changes are audit-logged
```

### 3.6 Password Reset

```
User clicks "Forgot Password" on login page
  → Enters email
  → System sends password reset link (expires in 1 hour)
  → User clicks link
  → User sets new password
  → User is redirected to login
  → Old session tokens are invalidated
```

---

## 4. Data Entities

### 4.1 Entity Relationship Summary

```
User ──────< UserRole >────── Role
User ──────< EmployeeProfile
Department ──< EmployeeProfile
EmployeeProfile ──< PayrollRunEntry >────── PayrollRun
PayrollRun ──< Payslip
User ──────< AuditLog
PayrollRun ──< AuditLog
TaxRule (standalone, company-wide)
```

### 4.2 Entity Definitions

#### User
| Field | Type | Constraints | Notes |
|---|---|---|---|
| id | UUID | PK | |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Login identifier |
| password_hash | VARCHAR(255) | NOT NULL | Bcrypt hash |
| first_name | VARCHAR(100) | NOT NULL | |
| last_name | VARCHAR(100) | NOT NULL | |
| is_active | BOOLEAN | DEFAULT true | Soft delete flag |
| created_at | TIMESTAMP | NOT NULL | |
| updated_at | TIMESTAMP | NOT NULL | |

#### Role (enum or lookup table)
| Value | Notes |
|---|---|
| SUPER_ADMIN | |
| ADMIN | |
| PAYROLL_ADMIN | |
| PAYROLL_OFFICER | |
| MANAGER | |
| EMPLOYEE | |

#### UserRole (join table — allows one user to have one or more roles)
| Field | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| user_id | UUID | FK → User, NOT NULL |
| role | ENUM | NOT NULL |
| assigned_at | TIMESTAMP | NOT NULL |
| assigned_by | UUID | FK → User |

#### Department
| Field | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| name | VARCHAR(100) | UNIQUE, NOT NULL |
| created_at | TIMESTAMP | NOT NULL |

#### EmployeeProfile
| Field | Type | Constraints | Notes |
|---|---|---|---|
| id | UUID | PK | |
| user_id | UUID | FK → User, UNIQUE | One profile per user |
| employee_code | VARCHAR(20) | UNIQUE, NOT NULL | Internal ID e.g. EMP-001 |
| department_id | UUID | FK → Department | |
| job_title | VARCHAR(100) | NOT NULL | |
| hire_date | DATE | NOT NULL | |
| base_salary | DECIMAL(12,2) | NOT NULL | Monthly base salary |
| bank_name | VARCHAR(100) | | |
| bank_account_number | VARCHAR(50) | | Encrypted at rest |
| bank_routing_number | VARCHAR(50) | | Encrypted at root |
| is_active | BOOLEAN | DEFAULT true | |
| created_at | TIMESTAMP | NOT NULL | |
| updated_at | TIMESTAMP | NOT NULL | |

#### TaxRule
| Field | Type | Constraints | Notes |
|---|---|---|---|
| id | UUID | PK | |
| name | VARCHAR(100) | NOT NULL | e.g. "Federal Tax 2026" |
| type | ENUM | NOT NULL | FLAT_RATE or PROGRESSIVE |
| rate | DECIMAL(5,4) | | For FLAT_RATE e.g. 0.2000 = 20% |
| brackets | JSONB | | For PROGRESSIVE (see 4.3) |
| is_active | BOOLEAN | DEFAULT true | |
| created_at | TIMESTAMP | NOT NULL | |
| updated_at | TIMESTAMP | NOT NULL | |

#### PayrollRun
| Field | Type | Constraints | Notes |
|---|---|---|---|
| id | UUID | PK | |
| pay_period_month | INT | NOT NULL | 1–12 |
| pay_period_year | INT | NOT NULL | |
| status | ENUM | NOT NULL | DRAFT, PENDING_APPROVAL, APPROVED, REJECTED, COMPLETED |
| initiated_by | UUID | FK → User | Payroll Officer |
| approved_by | UUID | FK → User | Admin (nullable until approved) |
| rejection_reason | TEXT | | Mandatory if status = REJECTED |
| total_gross | DECIMAL(14,2) | | Computed on submit |
| total_deductions | DECIMAL(14,2) | | Computed on submit |
| total_net | DECIMAL(14,2) | | Computed on submit |
| employee_count | INT | | Number of employees in run |
| created_at | TIMESTAMP | NOT NULL | |
| updated_at | TIMESTAMP | NOT NULL | |

**Unique constraint:** (pay_period_month, pay_period_year) — only one active run per pay period.

#### PayrollRunEntry
| Field | Type | Constraints | Notes |
|---|---|---|---|
| id | UUID | PK | |
| payroll_run_id | UUID | FK → PayrollRun, NOT NULL | |
| employee_profile_id | UUID | FK → EmployeeProfile, NOT NULL | |
| base_salary | DECIMAL(12,2) | NOT NULL | Snapshot from employee at run time |
| overtime | DECIMAL(12,2) | DEFAULT 0 | |
| bonus | DECIMAL(12,2) | DEFAULT 0 | |
| gross_pay | DECIMAL(12,2) | NOT NULL | base + overtime + bonus |
| tax_rule_id | UUID | FK → TaxRule | |
| tax_amount | DECIMAL(12,2) | NOT NULL | Calculated deduction |
| other_deductions | DECIMAL(12,2) | DEFAULT 0 | |
| total_deductions | DECIMAL(12,2) | NOT NULL | tax_amount + other_deductions |
| net_pay | DECIMAL(12,2) | NOT NULL | gross_pay - total_deductions |
| created_at | TIMESTAMP | NOT NULL | |

**Unique constraint:** (payroll_run_id, employee_profile_id)

#### Payslip
| Field | Type | Constraints | Notes |
|---|---|---|---|
| id | UUID | PK | |
| payroll_run_id | UUID | FK → PayrollRun, NOT NULL | |
| employee_profile_id | UUID | FK → EmployeeProfile, NOT NULL | |
| pdf_storage_path | VARCHAR(500) | | Path/key in file storage |
| email_sent | BOOLEAN | DEFAULT false | |
| email_sent_at | TIMESTAMP | | |
| created_at | TIMESTAMP | NOT NULL | |

**Unique constraint:** (payroll_run_id, employee_profile_id)

#### AuditLog
| Field | Type | Constraints | Notes |
|---|---|---|---|
| id | UUID | PK | |
| user_id | UUID | FK → User | Who performed the action |
| action | VARCHAR(50) | NOT NULL | e.g. PAYROLL_CREATE, PAYROLL_APPROVE, EMPLOYEE_UPDATE |
| entity_type | VARCHAR(50) | NOT NULL | e.g. PayrollRun, EmployeeProfile, User |
| entity_id | UUID | NOT NULL | ID of the affected record |
| old_value | JSONB | | Previous state (for updates) |
| new_value | JSONB | | New state (for creates/updates) |
| ip_address | VARCHAR(45) | | IPv4 or IPv6 |
| user_agent | TEXT | | Browser/client info |
| created_at | TIMESTAMP | NOT NULL | |

**Index:** (user_id, created_at), (entity_type, entity_id), (action, created_at)

---

## 5. Database Requirements

### 5.1 PostgreSQL Version

Minimum: PostgreSQL 14 (for JSONB, ENUM support)

### 5.2 Schema Design Principles

- All tables use UUID primary keys (v4)
- Timestamps stored in UTC
- Soft deletes for User and EmployeeProfile (is_active flag)
- Hard deletes never used — audit trail preservation
- Bank details encrypted at application level before storage (AES-256)
- All monetary fields use DECIMAL (never FLOAT)

### 5.3 Indexes

| Table | Index | Type | Purpose |
|---|---|---|---|
| User | email | UNIQUE | Login lookup |
| UserRole | user_id | BTREE | Role lookup per user |
| EmployeeProfile | user_id | UNIQUE | Profile lookup |
| EmployeeProfile | department_id | BTREE | Department filtering |
| EmployeeProfile | employee_code | UNIQUE | Employee search |
| PayrollRun | (pay_period_month, pay_period_year) | UNIQUE | Prevent duplicate runs |
| PayrollRun | status | BTREE | Dashboard filtering |
| PayrollRunEntry | payroll_run_id | BTREE | Run detail lookup |
| PayrollRunEntry | employee_profile_id | BTREE | Employee history |
| Payslip | payroll_run_id | BTREE | Run payslips |
| Payslip | employee_profile_id | BTREE | Employee payslip history |
| AuditLog | user_id, created_at | BTREE | User activity log |
| AuditLog | entity_type, entity_id | BTREE | Entity history |
| AuditLog | action, created_at | BTREE | Action filtering |

### 5.4 Constraints

- PayrollRun: unique(pay_period_month, pay_period_year)
- PayrollRunEntry: unique(payroll_run_id, employee_profile_id)
- Payslip: unique(payroll_run_id, employee_profile_id)
- PayrollRunEntry.net_pay = gross_pay - total_deductions (application-level validation)
- rejection_reason NOT NULL when status = REJECTED (application-level)

### 5.5 Migrations

- Use a migration tool (Prisma Migrate, Drizzle Kit, or Knex)
- All migrations version-controlled
- No manual schema changes in production

---

## 6. Authentication + APIs

### 6.1 Authentication

| Aspect | Specification |
|---|---|
| Provider | NextAuth.js (Auth.js) v5 |
| Strategy | JWT-based sessions (not database sessions) |
| Credentials | Email + password only (MVP) |
| Password hashing | bcrypt, 12 rounds |
| Password reset | Email-based reset link, expires in 1 hour |
| Session duration | 30 minutes inactive, 24 hours max |
| CSRF protection | Enabled (NextAuth default) |
| Rate limiting | 5 failed login attempts → 15 min lockout |

### 6.2 API Structure (Next.js App Router)

All APIs are co-located under `/api/` using Next.js Route Handlers.

#### Auth APIs
| Method | Endpoint | Auth Required | Roles | Description |
|---|---|---|---|---|
| POST | /api/auth/login | No | — | Email + password login |
| POST | /api/auth/logout | Yes | All | Destroy session |
| POST | /api/auth/forgot-password | No | — | Send reset email |
| POST | /api/auth/reset-password | No | — | Reset with token |
| GET | /api/auth/me | Yes | All | Get current user + roles |

#### User Management APIs (Super Admin only)
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | /api/users | SUPER_ADMIN | List all users |
| POST | /api/users | SUPER_ADMIN | Create user |
| PUT | /api/users/:id | SUPER_ADMIN | Update user |
| DELETE | /api/users/:id | SUPER_ADMIN | Deactivate user |
| PUT | /api/users/:id/role | SUPER_ADMIN | Assign role |

#### Employee Management APIs (Admin)
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | /api/employees | ADMIN, PAYROLL_ADMIN | List employees |
| POST | /api/employees | ADMIN | Create employee |
| PUT | /api/employees/:id | ADMIN | Update employee |
| DELETE | /api/employees/:id | ADMIN | Deactivate employee |
| GET | /api/employees/:id | ADMIN | Get employee detail |

#### Department APIs
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | /api/departments | ADMIN, PAYROLL_ADMIN, PAYROLL_OFFICER | List departments |
| POST | /api/departments | ADMIN | Create department |
| PUT | /api/departments/:id | ADMIN | Update department |

#### Payroll Run APIs
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | /api/payroll-runs | PAYROLL_OFFICER, PAYROLL_ADMIN, ADMIN | List payroll runs |
| POST | /api/payroll-runs | PAYROLL_OFFICER | Create new payroll run |
| GET | /api/payroll-runs/:id | PAYROLL_OFFICER, PAYROLL_ADMIN, ADMIN | Get run detail + entries |
| PUT | /api/payroll-runs/:id/entries | PAYROLL_OFFICER | Add/update salary components |
| POST | /api/payroll-runs/:id/submit | PAYROLL_OFFICER | Submit for approval |
| POST | /api/payroll-runs/:id/approve | ADMIN | Approve payroll run |
| POST | /api/payroll-runs/:id/reject | ADMIN | Reject with reason |

#### Payslip APIs
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | /api/payslips | EMPLOYEE | List own payslips |
| GET | /api/payslips/:id | EMPLOYEE | Get own payslip detail |
| GET | /api/payslips/:id/download | EMPLOYEE | Download PDF |
| GET | /api/payroll-runs/:id/payslips | PAYROLL_OFFICER, ADMIN | List payslips for a run |

#### Tax Rule APIs (Payroll Admin)
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | /api/tax-rules | PAYROLL_ADMIN, ADMIN | List tax rules |
| POST | /api/tax-rules | PAYROLL_ADMIN | Create tax rule |
| PUT | /api/tax-rules/:id | PAYROLL_ADMIN | Update tax rule |

#### Audit Log APIs (Super Admin)
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | /api/audit-logs | SUPER_ADMIN | List audit logs (paginated, filterable) |

### 6.3 API Response Format

```json
// Success
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 150,
    "totalPages": 8
  }
}

// Error
{
  "success": false,
  "error": {
    "code": "PAYROLL_ALREADY_APPROVED",
    "message": "This payroll run has already been approved."
  }
}
```

### 6.4 API Middleware

Every API route passes through:

1. **Auth middleware** — Verify JWT session, attach user to request
2. **RBAC middleware** — Check user role against allowed roles for the endpoint
3. **Audit middleware** — Log write operations (POST, PUT, DELETE) to AuditLog
4. **Rate limiter** — Prevent abuse (100 requests/min per user)

---

## 7. Edge Cases

| ID | Scenario | Expected Behavior |
|---|---|---|
| EC-01 | Payroll Officer tries to approve own run | Blocked by RBAC — only Admin can approve |
| EC-02 | Two Payroll Officers try to edit same payroll run simultaneously | Last-write-wins with optimistic locking (check `updated_at`) |
| EC-03 | Admin rejects a payroll run that was already rejected | Only DRAFT runs can be edited. Rejected runs must be re-initiated or resubmitted from DRAFT. |
| EC-04 | Employee account exists but has no EmployeeProfile | Employee can log in but sees "No payslips available" message. Cannot access salary data. |
| EC-05 | Payroll run initiated for a month that already has a COMPLETED run | System blocks creation. Only one run per (month, year). |
| EC-06 | Employee is deactivated mid-payroll-run | Employee's entry remains in the run. Payslip is still generated. Email is sent to last known email. |
| EC-07 | Tax rule is edited while a payroll run is in DRAFT | Run uses the tax rule snapshot at time of calculation, not the current rule. Store tax_rule_id and tax_amount on the entry. |
| EC-08 | Email delivery fails for an employee's payslip | Log failure. Mark email_sent = false. Admin can trigger manual retry. System retries up to 3 times with exponential backoff. |
| EC-09 | PDF generation fails for an entry | Block payroll approval until all PDFs are generated. Show error to Admin. |
| EC-10 | Employee tries to view another employee's payslip | API returns 403. Frontend never shows other employees' data. |
| EC-11 | Super Admin deactivates themselves | Blocked. System requires at least one active Super Admin. |
| EC-12 | Pay period is in the future | System blocks payroll runs for future months. |
| EC-13 | Employee has no bank details on file | Payslip is still generated. Bank transfer integration (future) will flag this. Admin is warned during employee creation. |
| EC-14 | Multiple roles assigned to one user | User gets the union of all permissions. Payroll Officer + Manager = can submit payroll AND view team data. |
| EC-15 | Session expires while user is editing payroll run | Unsaved changes are lost. Frontend should auto-save draft every 60 seconds. |

---

## 8. Error States

| Error Code | HTTP Status | Message | Trigger |
|---|---|---|---|
| AUTH_INVALID_CREDENTIALS | 401 | "Invalid email or password" | Wrong login credentials |
| AUTH_ACCOUNT_LOCKED | 429 | "Account locked. Try again in 15 minutes." | Too many failed attempts |
| AUTH_SESSION_EXPIRED | 401 | "Session expired. Please log in again." | JWT expired |
| AUTH_PASSWORD_RESET_EXPIRED | 400 | "Reset link expired. Request a new one." | Token > 1 hour old |
| RBAC_FORBIDDEN | 403 | "You do not have permission to perform this action." | Role mismatch |
| EMPLOYEE_NOT_FOUND | 404 | "Employee not found." | Invalid employee ID |
| EMPLOYEE_EMAIL_EXISTS | 409 | "An employee with this email already exists." | Duplicate email on create |
| PAYROLL_RUN_EXISTS | 409 | "A payroll run already exists for this period." | Duplicate period |
| PAYROLL_RUN_NOT_DRAFT | 400 | "Only draft payroll runs can be edited." | Edit non-draft run |
| PAYROLL_RUN_EMPTY | 400 | "Payroll run must include at least one employee." | Submit empty run |
| PAYROLL_RUN_NOT_SUBMITTED | 400 | "Payroll run must be submitted before approval." | Approve non-submitted run |
| PAYROLL_RUN_ALREADY_APPROVED | 400 | "This payroll run has already been approved." | Re-approve |
| PAYROLL_REJECTION_NO_REASON | 400 | "Rejection reason is required." | Reject without reason |
| PAYSPLIP_GENERATION_FAILED | 500 | "Failed to generate payslip. Please try again." | PDF generation error |
| EMAIL_DELIVERY_FAILED | 500 | "Failed to send payslip email. Will retry." | Email service error |
| TAX_RULE_IN_USE | 400 | "This tax rule is used in active payroll runs and cannot be deleted." | Delete used rule |
| SUPER_ADMIN_LAST | 400 | "Cannot deactivate the last Super Admin." | Deactivate last SA |
| VALIDATION_ERROR | 422 | "Invalid input: [details]" | Schema validation failure |
| INTERNAL_ERROR | 500 | "An unexpected error occurred." | Unhandled exception |

---

## 9. Security Considerations

### 9.1 Authentication & Session

| Control | Implementation |
|---|---|
| Password hashing | bcrypt, 12 salt rounds |
| JWT expiration | Access token: 30 min idle, 24 hr max |
| Password reset token | Single-use, 1-hour expiry, cryptographically random |
| Account lockout | 5 failed attempts → 15 min cooldown |
| HTTPS | Enforced in production (HSTS header) |
| Secure cookies | httpOnly, secure, sameSite=strict |

### 9.2 Authorization (RBAC)

| Control | Implementation |
|---|---|
| Permission check | Server-side on every API route (middleware) |
| Role enforcement | Middleware rejects requests before handler runs |
| No client-side-only auth | Frontend hides UI, but backend enforces all rules |
| Employee isolation | Employee can only query own payslips (WHERE user_id = session.user.id) |

### 9.3 Data Protection

| Control | Implementation |
|---|---|
| Bank details encryption | AES-256-GCM at application level before DB storage |
| Sensitive fields | Never returned in API responses unless authorized |
| Audit trail | Immutable — no update or delete on AuditLog table |
| Password field | Never returned in any API response |
| SQL injection | ORM/parameterized queries only (Prisma or Drizzle) |
| XSS | React auto-escapes. Sanitize any user input rendered as HTML. |
| CORS | Restrict to application domain only |

### 9.4 Payroll Data Isolation

| Role | Can See Individual Salary Data? |
|---|---|
| Super Admin | No (sees audit logs, not salary) |
| Admin | Yes (for approval workflow) |
| Payroll Admin | Department aggregates only |
| Payroll Officer | Yes (for data entry only) |
| Manager | No |
| Employee | Own payslips only |

### 9.5 Infrastructure

| Control | Implementation |
|---|---|
| Environment variables | Stored in Vercel/ hosting platform, never in code |
| Database access | Restricted to application server IPs only |
| Secrets rotation | Rotate API keys quarterly |
| Dependency scanning | Use `npm audit` / Snyk in CI |

---

## 10. Testing Requirements

### 10.1 Unit Tests

| Area | Scope | Framework |
|---|---|---|
| Payroll calculation logic | Gross, tax, deductions, net pay | Vitest or Jest |
| Role permission checks | Each role against each endpoint | Vitest or Jest |
| Tax rule application | Flat rate and progressive bracket logic | Vitest or Jest |
| Validation functions | Input sanitization, date ranges, amounts | Vitest or Jest |

### 10.2 Integration Tests

| Area | Scope | Framework |
|---|---|---|
| API route handlers | Full request → response cycle | Vitest + supertest or Playwright API testing |
| Database operations | CRUD + constraints + unique violations | Vitest + test DB |
| Auth flow | Login, logout, password reset, session expiry | Playwright |
| Payroll workflow | Create → Submit → Approve → Generate PDF → Email | Playwright or API integration |
| RBAC enforcement | Each role accessing each endpoint | API integration tests |

### 10.3 End-to-End Tests (E2E)

| Flow | Tool |
|---|---|
| Admin creates employee → employee logs in → views payslip | Playwright |
| Payroll Officer runs full payroll cycle | Playwright |
| Admin rejects payroll → Officer resubmits | Playwright |
| Employee tries to access another employee's payslip (expect 403) | Playwright |
| Password reset flow | Playwright |

### 10.4 Test Data

- Seed script creates: 1 Super Admin, 1 Admin, 1 Payroll Admin, 1 Payroll Officer, 1 Manager, 5 Employees across 2 departments
- Seed includes: one completed payroll run with payslips, one draft run, one pending-approval run
- All test data uses non-production emails (e.g., @test.local)

### 10.5 Coverage Targets

| Type | Minimum |
|---|---|
| Unit test coverage | 80% |
| Integration test coverage | 70% |
| Critical path E2E | 100% (all 6 user flows) |

### 10.6 CI/CD Testing

| Stage | Action |
|---|---|
| Pre-commit | Lint + type check |
| Pull request | Unit + integration tests must pass |
| Staging deploy | Full E2E suite runs |
| Production deploy | Smoke tests only (login, payslip view) |

---

## 11. Open Questions

These are ambiguities in the current PRD that need resolution before development begins:

| ID | Question | Impact | Options |
|---|---|---|---|
| Q1 | **Can a user have multiple roles?** (e.g., Payroll Admin + Manager) | Affects schema design (single role vs. many-to-many) | A: One role per user (simpler) / B: Multiple roles (flexible) |
| Q2 | **Should the Payroll Officer see only their own department's employees, or all employees?** | Affects data filtering in payroll run creation | A: All employees / B: Department-scoped |
| Q3 | **What happens when a Manager role is assigned? Who is their "team"?** | Manager's scope is undefined | A: By department (Manager of department X) / B: Explicit direct reports |
| Q4 | **Is the tax rule company-wide or per-employee?** | Affects TaxRule entity and calculation logic | A: One rule for all / B: Per-employee override |
| Q5 | **Should the system store the payslip PDF permanently, or only email it?** | Affects storage costs and retrieval | A: Store + email / B: Email only, generate on-demand |
| Q6 | **Can a payroll run be edited after rejection, or must a new one be created?** | Affects workflow state machine | A: Edit and resubmit / B: New run required |
| Q7 | **Should employees receive an in-app notification when payslips are ready, or email only?** | Affects notification system scope | A: Email only / B: Email + in-app bell notification |
| Q8 | **What bank transfer integration was mentioned in the PRD MVP scope?** | Out of scope in tech spec but mentioned in PRD | Clarify if this is post-MVP or if basic bank detail storage is enough |
| Q9 | **Should the system support CSV/Excel import for salary components, or only manual entry?** | Affects Payroll Officer UX and complexity | A: Manual entry only / B: CSV import supported |
| Q10 | **What is the maximum number of employees per payroll run?** | Affects PDF generation batching and async processing | A: Up to 500 (same as company size) / B: Paginated/batched |
| Q11 | **Should rejected payroll runs preserve history, or is the rejection reason logged and the run reset?** | Affects AuditLog and PayrollRun status flow | A: Status resets to DRAFT, rejection logged in audit / B: Rejected state preserved, new run created |
| Q12 | **Should the payslip format be configurable, or is a single fixed template sufficient for MVP?** | Affects PDF generation complexity | A: Fixed template / B: Admin-configurable template |

---

*End of Technical Specification*
