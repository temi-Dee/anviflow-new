# AnviFlow — Architectural Specification (MVP)

> Based on: AnviFlow-PRD.md, AnviFlow-Technical-Spec.md
> Version: 1.0
> Date: 2026-09-07

---

## Table of Contents

1. [System Architecture Overview](#1-system-architecture-overview)
2. [Technology Stack](#2-technology-stack)
3. [Application Architecture](#3-application-architecture)
4. [Database Architecture](#4-database-architecture)
5. [Authentication Architecture](#5-authentication-architecture)
6. [API Architecture](#6-api-architecture)
7. [Frontend Architecture](#7-frontend-architecture)
8. [PDF Generation Architecture](#8-pdf-generation-architecture)
9. [Email Architecture](#9-email-architecture)
10. [Deployment Architecture](#10-deployment-architecture)
11. [Infrastructure & DevOps](#11-infrastructure--devops)
12. [Performance & Scalability](#12-performance--scalability)
13. [Monitoring & Observability](#13-monitoring--observability)

---

## 1. System Architecture Overview

### 1.1 High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT BROWSER                              │
│                    (React / Next.js SSR/CSR)                        │
└──────────────────────────────┬──────────────────────────────────────┘
                               │ HTTPS
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       VERCEL EDGE NETWORK                          │
│              (CDN, Edge Functions, Static Assets)                   │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    NEXT.JS APPLICATION SERVER                       │
│                                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │
│  │  Pages /  │  │  API     │  │  Auth    │  │  Server          │   │
│  │  layouts  │  │  Routes  │  │  Layer   │  │  Actions         │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘   │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    MIDDLEWARE LAYER                           │  │
│  │  [Rate Limiter] → [Auth] → [RBAC] → [Audit] → [Handler]     │  │
│  └──────────────────────────────────────────────────────────────┘  │
└────────┬──────────┬──────────┬──────────┬──────────────────────────┘
         │          │          │          │
         ▼          ▼          ▼          ▼
    ┌─────────┐ ┌────────┐ ┌────────┐ ┌─────────────────┐
    │PostgreSQL│ │Supabase│ │Resend  │ │react-pdf /      │
    │Database  │ │Storage │ │Email   │ │puppeteer        │
    └─────────┘ └────────┘ └────────┘ └─────────────────┘
```

### 1.2 Architecture Style

**Monolithic Next.js application** with clear internal layering.

| Decision | Choice | Rationale |
|---|---|---|
| Pattern | Monolith (modular) | MVP speed, team size (1-3 devs), deployment simplicity |
| Rendering | Hybrid SSR + CSR | SSR for dashboards (SEO not needed, but fast initial load), CSR for interactive payroll editing |
| State | Server-side (DB) + Client-side (React state) | No need for Redis/cache at MVP scale |
| Communication | Server Actions + Route Handlers | Server Actions for mutations, Route Handlers for API consumption |

---

## 2. Technology Stack

### 2.1 Core Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Runtime | Node.js | 20 LTS | Server runtime |
| Framework | Next.js | 15.x | Full-stack React framework |
| Language | TypeScript | 5.x | Type safety across stack |
| Database | PostgreSQL | 14+ | Primary data store |
| ORM | Prisma | 6.x | Schema management, migrations, query builder |
| Auth | Auth.js (NextAuth) | 5.x | Authentication + session management |

### 2.2 Frontend Stack

| Technology | Version | Purpose |
|---|---|---|
| React | 19.x | UI library |
| Tailwind CSS | 4.x | Utility-first styling |
| shadcn/ui | latest | Accessible component primitives |
| React Hook Form | 7.x | Form state management + validation |
| Zod | 3.x | Schema validation (shared with backend) |
| TanStack Query | 5.x | Server state management, caching, refetching |
| date-fns | 4.x | Date formatting/manipulation |
| Recharts | 2.x | Dashboard charts (department summaries) |

### 2.3 Backend Stack

| Technology | Version | Purpose |
|---|---|---|
| Prisma | 6.x | ORM + migrations + query builder |
| bcryptjs | 2.x | Password hashing |
| jose | 5.x | JWT token handling (used by Auth.js) |
| zod | 3.x | Request validation |
| nanoid | 3.x | Secure random ID generation (password reset tokens) |

### 2.4 External Services

| Service | Provider | Purpose |
|---|---|---|
| Email | Resend | Transactional email + PDF attachment delivery |
| PDF Generation | `@react-pdf/renderer` | Payslip PDF generation |
| File Storage | Supabase Storage | Persistent payslip PDF storage |
| Database Hosting | Supabase (PostgreSQL) | Managed PostgreSQL with pooling |
| Hosting | Vercel | Application hosting + edge network |
| Monitoring | Vercel Analytics + Sentry | Performance + error tracking |

### 2.5 Dev/Testing Stack

| Technology | Purpose |
|---|---|
| Vitest | Unit + integration testing |
| Playwright | End-to-end testing |
| ESLint | Code linting |
| Prettier | Code formatting |
| Husky | Git hooks (pre-commit lint) |
| lint-staged | Run linters on staged files |

---

## 3. Application Architecture

### 3.1 Project Structure

```
anviflow/
├── prisma/
│   ├── schema.prisma              # Database schema
│   ├── seed.ts                    # Seed script
│   └── migrations/                # Auto-generated migrations
│
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── (auth)/                # Auth route group (no layout shared with dashboard)
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── forgot-password/
│   │   │   │   └── page.tsx
│   │   │   ├── reset-password/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   ├── (dashboard)/           # Dashboard route group (protected layout)
│   │   │   ├── layout.tsx         # Sidebar, topbar, role-based nav
│   │   │   ├── page.tsx           # Role-based dashboard home
│   │   │   │
│   │   │   ├── employees/
│   │   │   │   ├── page.tsx               # Employee list
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx           # Create employee
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx           # View employee
│   │   │   │       └── edit/
│   │   │   │           └── page.tsx       # Edit employee
│   │   │   │
│   │   │   ├── payroll/
│   │   │   │   ├── page.tsx               # Payroll runs list
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx           # Create payroll run
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx           # Payroll run detail
│   │   │   │       └── review/
│   │   │   │           └── page.tsx       # Admin review/approve
│   │   │   │
│   │   │   ├── payslips/
│   │   │   │   ├── page.tsx               # My payslips (employee view)
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx           # Single payslip detail
│   │   │   │
│   │   │   ├── departments/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── tax-rules/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── users/
│   │   │   │   └── page.tsx               # Super Admin: user management
│   │   │   │
│   │   │   └── audit-log/
│   │   │       └── page.tsx               # Super Admin: audit log viewer
│   │   │
│   │   ├── api/                            # API Route Handlers
│   │   │   ├── auth/
│   │   │   │   └── [...nextauth]/
│   │   │   │       └── route.ts           # Auth.js catch-all
│   │   │   ├── users/
│   │   │   │   ├── route.ts               # GET (list), POST (create)
│   │   │   │   └── [id]/
│   │   │   │       ├── route.ts           # GET, PUT, DELETE
│   │   │   │       └── role/
│   │   │   │           └── route.ts       # PUT (assign role)
│   │   │   ├── employees/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   ├── departments/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   ├── payroll-runs/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       ├── route.ts
│   │   │   │       ├── entries/
│   │   │   │       │   └── route.ts
│   │   │   │       ├── submit/
│   │   │   │       │   └── route.ts
│   │   │   │       ├── approve/
│   │   │   │       │   └── route.ts
│   │   │   │       ├── reject/
│   │   │   │       │   └── route.ts
│   │   │   │       └── payslips/
│   │   │   │           └── route.ts
│   │   │   ├── payslips/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       ├── route.ts
│   │   │   │       └── download/
│   │   │   │           └── route.ts
│   │   │   ├── tax-rules/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   └── audit-logs/
│   │   │       └── route.ts
│   │   │
│   │   ├── layout.tsx                       # Root layout
│   │   ├── not-found.tsx
│   │   ├── error.tsx
│   │   └── globals.css
│   │
│   ├── lib/                                 # Shared utilities
│   │   ├── auth.ts                          # Auth.js config + helpers
│   │   ├── prisma.ts                        # Prisma client singleton
│   │   ├── encryption.ts                    # AES-256-GCM encrypt/decrypt
│   │   ├── pdf.ts                           # PDF generation logic
│   │   ├── email.ts                         # Resend email client
│   │   ├── validations/                     # Zod schemas (shared)
│   │   │   ├── auth.ts
│   │   │   ├── employee.ts
│   │   │   ├── payroll.ts
│   │   │   ├── tax-rule.ts
│   │   │   └── user.ts
│   │   └── constants.ts                     # Role enums, status enums, config
│   │
│   ├── server/                              # Server-side business logic
│   │   ├── services/
│   │   │   ├── employee.service.ts
│   │   │   ├── payroll.service.ts
│   │   │   ├── payslip.service.ts
│   │   │   ├── tax-rule.service.ts
│   │   │   ├── user.service.ts
│   │   │   └── audit.service.ts
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts
│   │   │   ├── rbac.middleware.ts
│   │   │   ├── rate-limit.middleware.ts
│   │   │   └── audit.middleware.ts
│   │   └── actions/
│   │       ├── employee.actions.ts
│   │       ├── payroll.actions.ts
│   │       └── auth.actions.ts
│   │
│   ├── components/                          # Shared UI components
│   │   ├── ui/                              # shadcn/ui primitives
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Topbar.tsx
│   │   │   └── DashboardLayout.tsx
│   │   ├── employees/
│   │   ├── payroll/
│   │   ├── payslips/
│   │   └── shared/
│   │       ├── DataTable.tsx
│   │       ├── PageHeader.tsx
│   │       ├── ConfirmDialog.tsx
│   │       └── EmptyState.tsx
│   │
│   ├── hooks/                               # Custom React hooks
│   │   ├── useUser.ts
│   │   ├── usePagination.ts
│   │   └── useDebounce.ts
│   │
│   ├── types/                               # TypeScript type definitions
│   │   ├── index.ts
│   │   └── api.ts
│   │
│   └── providers/                           # React context providers
│       ├── AuthProvider.tsx
│       └── QueryProvider.tsx
│
├── tests/
│   ├── unit/
│   │   ├── services/
│   │   ├── lib/
│   │   └── validations/
│   ├── integration/
│   │   └── api/
│   └── e2e/
│       ├── auth.spec.ts
│       ├── payroll.spec.ts
│       └── payslip.spec.ts
│
├── public/
│   ├── logo.svg
│   └── payslip-template/          # PDF template assets
│
├── .env.local                     # Environment variables (gitignored)
├── .env.example                   # Template for env vars
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── vitest.config.ts
├── playwright.config.ts
└── package.json
```

### 3.2 Layered Architecture

```
┌─────────────────────────────────────────────────────┐
│                 PRESENTATION LAYER                   │
│     Pages, Components, Hooks, Client State           │
├─────────────────────────────────────────────────────┤
│                 API LAYER                            │
│   Route Handlers, Server Actions, Middleware          │
├─────────────────────────────────────────────────────┤
│                 SERVICE LAYER                        │
│   Business Logic, Validation, Calculations           │
├─────────────────────────────────────────────────────┤
│                 DATA ACCESS LAYER                    │
│   Prisma ORM, Queries, Transactions                  │
├─────────────────────────────────────────────────────┤
│                 DATABASE                             │
│   PostgreSQL, Migrations, Indexes                    │
└─────────────────────────────────────────────────────┘
```

**Data flow for a write operation:**

```
Browser → Route Handler → Auth Middleware → RBAC Middleware
  → Validation (Zod) → Service Layer → Prisma Transaction
  → Audit Log Write → Response → Browser
```

**Data flow for a read operation:**

```
Browser → Route Handler → Auth Middleware → RBAC Middleware
  → Service Layer → Prisma Query → Response (sanitized) → Browser
```

### 3.3 Key Architectural Patterns

| Pattern | Where Used | Purpose |
|---|---|---|
| **Singleton** | Prisma client (`lib/prisma.ts`) | Single DB connection pool |
| **Service Layer** | `server/services/*.ts` | Isolate business logic from route handlers |
| **Middleware Chain** | `server/middleware/*.ts` | Composable auth, RBAC, audit, rate-limit |
| **Repository Pattern** | Prisma client usage in services | Data access abstraction |
| **Shared Validation** | `lib/validations/*.ts` | Zod schemas used in both frontend forms and API validation |
| **Optimistic Locking** | `updated_at` check on PayrollRun | Prevent concurrent edit conflicts |
| **Soft Delete** | `is_active` on User, EmployeeProfile | Preserve data for audit trail |
| **Snapshot** | PayrollRunEntry copies base_salary + tax_rule | Immutable record of what was calculated |

---

## 4. Database Architecture

### 4.1 Entity Relationship Diagram

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│    User       │       │   UserRole    │       │    Role       │
│──────────────│       │──────────────│       │──────────────│
│ id (UUID PK) │──┐    │ id (UUID PK) │    ┌──│ id (UUID PK) │
│ email        │  └───>│ user_id (FK) │    │  │ name (ENUM)  │
│ password_hash│       │ role (ENUM)  │───>│  └──────────────┘
│ first_name   │       │ assigned_at  │    │
│ last_name    │       │ assigned_by  │    │
│ is_active    │       └──────────────┘    │
│ created_at   │                           │
│ updated_at   │                           │
└──────┬───────┘                           │
       │                                   │
       │ 1:1                               │
       ▼                                   │
┌──────────────────┐                      │
│ EmployeeProfile   │                      │
│──────────────────│                      │
│ id (UUID PK)     │                      │
│ user_id (FK)     │─── UNIQUE            │
│ employee_code    │─── UNIQUE            │
│ department_id(FK)│──┐                   │
│ job_title        │  │                   │
│ hire_date        │  │                   │
│ base_salary      │  │                   │
│ bank_name        │  │                   │
│ bank_account_num │  │ (encrypted)       │
│ bank_routing_num │  │ (encrypted)       │
│ is_active        │  │                   │
│ created_at       │  │                   │
│ updated_at       │  │                   │
└──────────────────┘  │                   │
       │              │                   │
       │              ▼                   │
       │     ┌──────────────┐            │
       │     │  Department   │            │
       │     │──────────────│            │
       │     │ id (UUID PK) │            │
       │     │ name         │            │
       │     │ created_at   │            │
       │     └──────────────┘            │
       │                                 │
       │ 1:N                             │
       ▼                                 │
┌──────────────────────┐                 │
│  PayrollRunEntry      │                 │
│──────────────────────│                 │
│ id (UUID PK)         │                 │
│ payroll_run_id (FK)  │──┐              │
│ employee_profile_id  │──┘              │
│ base_salary          │                 │
│ overtime             │                 │
│ bonus                │                 │
│ gross_pay            │                 │
│ tax_rule_id (FK)     │──┐              │
│ tax_amount           │  │              │
│ other_deductions     │  │              │
│ total_deductions     │  │              │
│ net_pay              │  │              │
│ created_at           │  │              │
└──────────────────────┘  │              │
                          │              │
                          ▼              │
                 ┌──────────────┐        │
                 │   TaxRule     │        │
                 │──────────────│        │
                 │ id (UUID PK) │        │
                 │ name         │        │
                 │ type (ENUM)  │        │
                 │ rate         │        │
                 │ brackets     │        │
                 │ is_active    │        │
                 │ created_at   │        │
                 │ updated_at   │        │
                 └──────────────┘        │
                                         │
┌────────────────────┐                   │
│    PayrollRun       │                   │
│────────────────────│                   │
│ id (UUID PK)       │◀──────────────────┘
│ pay_period_month   │
│ pay_period_year    │
│ status (ENUM)      │
│ initiated_by (FK)  │──┐ (→ User)
│ approved_by (FK)   │  │ (→ User, nullable)
│ rejection_reason   │  │
│ total_gross        │  │
│ total_deductions   │  │
│ total_net          │  │
│ employee_count     │  │
│ created_at         │  │
│ updated_at         │  │
└────────────────────┘  │
       │                │
       │ 1:N            │
       ▼                │
┌────────────────────┐  │
│     Payslip         │  │
│────────────────────│  │
│ id (UUID PK)       │  │
│ payroll_run_id(FK) │  │
│ employee_profile_id│  │
│ pdf_storage_path   │  │
│ email_sent         │  │
│ email_sent_at      │  │
│ created_at         │  │
└────────────────────┘  │
                        │
┌────────────────────┐  │
│    AuditLog         │  │
│────────────────────│  │
│ id (UUID PK)       │  │
│ user_id (FK)       │◀─┘
│ action             │
│ entity_type        │
│ entity_id          │
│ old_value (JSONB)  │
│ new_value (JSONB)  │
│ ip_address         │
│ user_agent         │
│ created_at         │
└────────────────────┘
```

### 4.2 Prisma Schema Design

```prisma
// Key schema decisions:
// - UUID v4 for all primary keys
// - PostgreSQL enums for fixed value sets
// - Decimal for all money fields (never Float)
// - JSONB for flexible data (tax brackets, audit values)
// - Soft deletes via is_active boolean
// - Timestamps on all tables

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  SUPER_ADMIN
  ADMIN
  PAYROLL_ADMIN
  PAYROLL_OFFICER
  MANAGER
  EMPLOYEE
}

enum PayrollStatus {
  DRAFT
  PENDING_APPROVAL
  APPROVED
  REJECTED
  COMPLETED
}

enum TaxType {
  FLAT_RATE
  PROGRESSIVE
}

model User {
  id            String   @id @default(uuid()) @db.Uuid
  email         String   @unique @db.VarChar(255)
  passwordHash  String   @map("password_hash") @db.VarChar(255)
  firstName     String   @map("first_name") @db.VarChar(100)
  lastName      String   @map("last_name") @db.VarChar(100)
  isActive      Boolean  @default(true) @map("is_active")
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")

  employeeProfile EmployeeProfile?
  assignedRoles   UserRole[]        @relation("AssignedRoles")
  initiatedRuns   PayrollRun[]      @relation("InitiatedRuns")
  approvedRuns    PayrollRun[]      @relation("ApprovedRuns")
  auditLogs       AuditLog[]

  @@map("users")
}

model UserRole {
  id         String   @id @default(uuid()) @db.Uuid
  userId     String   @map("user_id") @db.Uuid
  role       Role
  assignedAt DateTime @default(now()) @map("assigned_at")
  assignedBy String?  @map("assigned_by") @db.Uuid

  user       User     @relation("AssignedRoles", fields: [userId], references: [id])

  @@unique([userId, role])
  @@map("user_roles")
}

model Department {
  id        String   @id @default(uuid()) @db.Uuid
  name      String   @unique @db.VarChar(100)
  createdAt DateTime @default(now()) @map("created_at")

  employees EmployeeProfile[]

  @@map("departments")
}

model EmployeeProfile {
  id               String   @id @default(uuid()) @db.Uuid
  userId           String   @unique @map("user_id") @db.Uuid
  employeeCode     String   @unique @map("employee_code") @db.VarChar(20)
  departmentId     String?  @map("department_id") @db.Uuid
  jobTitle         String   @map("job_title") @db.VarChar(100)
  hireDate         DateTime @db.Date @map("hire_date")
  baseSalary       Decimal  @map("base_salary") @db.Decimal(12, 2)
  bankName         String?  @map("bank_name") @db.VarChar(100)
  bankAccountNumber String? @map("bank_account_number") @db.VarChar(50)
  bankRoutingNumber String? @map("bank_routing_number") @db.VarChar(50)
  isActive         Boolean  @default(true) @map("is_active")
  createdAt        DateTime @default(now()) @map("created_at")
  updatedAt        DateTime @updatedAt @map("updated_at")

  user             User           @relation(fields: [userId], references: [id])
  department       Department?    @relation(fields: [departmentId], references: [id])
  payrollEntries   PayrollRunEntry[]
  payslips         Payslip[]

  @@index([departmentId])
  @@map("employee_profiles")
}

model TaxRule {
  id        String   @id @default(uuid()) @db.Uuid
  name      String   @db.VarChar(100)
  type      TaxType
  rate      Decimal? @db.Decimal(5, 4)
  brackets  Json?    // For PROGRESSIVE type
  isActive  Boolean  @default(true) @map("is_active")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  payrollEntries PayrollRunEntry[]

  @@map("tax_rules")
}

model PayrollRun {
  id              String        @id @default(uuid()) @db.Uuid
  payPeriodMonth  Int           @map("pay_period_month")
  payPeriodYear   Int           @map("pay_period_year")
  status          PayrollStatus @default(DRAFT)
  initiatedBy     String        @map("initiated_by") @db.Uuid
  approvedBy      String?       @map("approved_by") @db.Uuid
  rejectionReason String?       @map("rejection_reason") @db.Text
  totalGross      Decimal?      @map("total_gross") @db.Decimal(14, 2)
  totalDeductions Decimal?      @map("total_deductions") @db.Decimal(14, 2)
  totalNet        Decimal?      @map("total_net") @db.Decimal(14, 2)
  employeeCount   Int?          @map("employee_count")
  createdAt       DateTime      @default(now()) @map("created_at")
  updatedAt       DateTime      @updatedAt @map("updated_at")

  initiator       User          @relation("InitiatedRuns", fields: [initiatedBy], references: [id])
  approver        User?         @relation("ApprovedRuns", fields: [approvedBy], references: [id])
  entries         PayrollRunEntry[]
  payslips        Payslip[]

  @@unique([payPeriodMonth, payPeriodYear])
  @@index([status])
  @@map("payroll_runs")
}

model PayrollRunEntry {
  id                String  @id @default(uuid()) @db.Uuid
  payrollRunId      String  @map("payroll_run_id") @db.Uuid
  employeeProfileId String  @map("employee_profile_id") @db.Uuid
  baseSalary        Decimal @map("base_salary") @db.Decimal(12, 2)
  overtime          Decimal @default(0) @db.Decimal(12, 2)
  bonus             Decimal @default(0) @db.Decimal(12, 2)
  grossPay          Decimal @map("gross_pay") @db.Decimal(12, 2)
  taxRuleId         String? @map("tax_rule_id") @db.Uuid
  taxAmount         Decimal @map("tax_amount") @db.Decimal(12, 2)
  otherDeductions   Decimal @default(0) @map("other_deductions") @db.Decimal(12, 2)
  totalDeductions   Decimal @map("total_deductions") @db.Decimal(12, 2)
  netPay            Decimal @map("net_pay") @db.Decimal(12, 2)
  createdAt         DateTime @default(now()) @map("created_at")

  payrollRun        PayrollRun    @relation(fields: [payrollRunId], references: [id])
  employeeProfile   EmployeeProfile @relation(fields: [employeeProfileId], references: [id])
  taxRule           TaxRule?      @relation(fields: [taxRuleId], references: [id])

  @@unique([payrollRunId, employeeProfileId])
  @@index([employeeProfileId])
  @@map("payroll_run_entries")
}

model Payslip {
  id                String   @id @default(uuid()) @db.Uuid
  payrollRunId      String   @map("payroll_run_id") @db.Uuid
  employeeProfileId String   @map("employee_profile_id") @db.Uuid
  pdfStoragePath    String?  @map("pdf_storage_path") @db.VarChar(500)
  emailSent         Boolean  @default(false) @map("email_sent")
  emailSentAt       DateTime? @map("email_sent_at")
  createdAt         DateTime @default(now()) @map("created_at")

  payrollRun        PayrollRun    @relation(fields: [payrollRunId], references: [id])
  employeeProfile   EmployeeProfile @relation(fields: [employeeProfileId], references: [id])

  @@unique([payrollRunId, employeeProfileId])
  @@index([employeeProfileId])
  @@map("payslips")
}

model AuditLog {
  id         String   @id @default(uuid()) @db.Uuid
  userId     String?  @map("user_id") @db.Uuid
  action     String   @db.VarChar(50)
  entityType String   @map("entity_type") @db.VarChar(50)
  entityId   String   @map("entity_id") @db.Uuid
  oldValue   Json?    @map("old_value")
  newValue   Json?    @map("new_value")
  ipAddress  String?  @map("ip_address") @db.VarChar(45)
  userAgent  String?  @map("user_agent") @db.Text
  createdAt  DateTime @default(now()) @map("created_at")

  user       User?    @relation(fields: [userId], references: [id])

  @@index([userId, createdAt])
  @@index([entityType, entityId])
  @@index([action, createdAt])
  @@map("audit_logs")
}
```

### 4.3 Migration Strategy

| Rule | Detail |
|---|---|
| Tool | `prisma migrate` |
| Naming | `YYYYMMDDHHMMSS_description` (auto-generated) |
| Rollback | Manual rollback scripts maintained alongside migrations |
| Production | `prisma migrate deploy` in CI/CD pipeline |
| Development | `prisma migrate dev` for local schema changes |
| Seed | `prisma db seed` runs `prisma/seed.ts` |

### 4.4 Database Connection Management

```typescript
// src/lib/prisma.ts
// Singleton pattern — prevents connection pool exhaustion in serverless

import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

---

## 5. Authentication Architecture

### 5.1 Auth.js (NextAuth v5) Configuration

```
┌──────────────────────────────────────────────────────┐
│                  AUTH FLOW                            │
│                                                      │
│  ┌─────────┐    ┌──────────┐    ┌──────────────┐   │
│  │ Browser  │───>│NextAuth  │───>│ Credentials  │   │
│  │ (login)  │    │ Handler  │    │ Provider     │   │
│  └─────────┘    └──────────┘    └──────┬───────┘   │
│                                         │            │
│                                         ▼            │
│                                  ┌──────────────┐   │
│                                  │ Validate     │   │
│                                  │ email + pwd  │   │
│                                  │ (bcrypt)     │   │
│                                  └──────┬───────┘   │
│                                         │            │
│                              ┌──────────┴──────────┐│
│                              │                     ││
│                         Invalid               Valid  │
│                              │                     ││
│                              ▼                     ▼│
│                         401 Error          ┌─────────┐
│                                            │ Create  │
│                                            │ JWT     │
│                                            │ (user id│
│                                            │ + roles)│
│                                            └────┬────┘
│                                                 │
│                                                 ▼
│                                            Set Cookie
│                                            (httpOnly,
│                                             secure,
│                                             sameSite)
└──────────────────────────────────────────────────────┘
```

### 5.2 JWT Token Structure

```typescript
// JWT payload (encrypted by Auth.js)
{
  sub: "user-uuid",                    // User ID
  email: "user@company.com",
  roles: ["PAYROLL_OFFICER"],          // Array from UserRole table
  iat: 1694000000,                     // Issued at
  exp: 1694001800                      // Expires (30 min)
}
```

### 5.3 Session Strategy

| Property | Value |
|---|---|
| Type | JWT (not database session) |
| Storage | Encrypted cookie (httpOnly, secure, sameSite=strict) |
| Idle timeout | 30 minutes |
| Absolute timeout | 24 hours |
| Refresh | Sliding window — refresh on activity if > 50% of idle timeout passed |

### 5.4 Password Reset Flow

```
1. User submits email to POST /api/auth/forgot-password
2. System generates cryptographically random token (32 bytes)
3. System stores hash(token) + userId + expiresAt in password_resets table
4. System sends email with link: /reset-password?token=<raw_token>
5. User clicks link, enters new password
6. System hashes token, looks up matching record
7. Checks expiresAt > now()
8. Updates user.passwordHash
9. Deletes all active sessions for this user
10. Deletes the password reset record
```

### 5.5 Rate Limiting

| Endpoint | Limit | Window | Action on breach |
|---|---|---|---|
| POST /api/auth/login | 5 attempts | 15 min | Lock account, return 429 |
| POST /api/auth/forgot-password | 3 requests | 1 hour | Return success (don't reveal if email exists) |
| POST /api/auth/reset-password | 3 attempts | 1 hour | Invalidate token |
| All other API routes | 100 requests | 1 min per user | Return 429 |

### 5.6 Middleware Authorization Flow

```
Request arrives
  │
  ▼
Rate Limit Check ──── EXCEEDED ──→ 429 Too Many Requests
  │ OK
  ▼
Auth Middleware ───── NO SESSION ──→ 401 Unauthorized
  │ VALID
  ▼
RBAC Middleware ───── WRONG ROLE ──→ 403 Forbidden
  │ VALID
  ▼
Route Handler Executes
  │
  ▼
Audit Middleware ──── (if write op) → Log to AuditLog table
  │
  ▼
Response to Client
```

---

## 6. API Architecture

### 6.1 Route Handler Pattern

Every route handler follows a consistent structure:

```typescript
// Pattern for every API route:

import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/server/middleware/auth.middleware'
import { withRBAC } from '@/server/middleware/rbac.middleware'
import { withAudit } from '@/server/middleware/audit.middleware'
import { validateRequest } from '@/lib/validations'

export const GET = withAuth(
  withRBAC(['ADMIN', 'PAYROLL_ADMIN'], async (req: NextRequest, ctx) => {
    // 1. Parse query params / body
    // 2. Call service layer
    // 3. Return sanitized response
    return NextResponse.json({ success: true, data: result })
  })
)

export const POST = withAuth(
  withRBAC(['PAYROLL_OFFICER'],
    withAudit('PAYROLL_CREATE', 'PayrollRun', async (req: NextRequest, ctx) => {
      // 1. Validate input with Zod
      const body = await validateRequest(req, createPayrollRunSchema)
      // 2. Call service
      const result = await payrollService.create(body, ctx.user)
      // 3. Return
      return NextResponse.json({ success: true, data: result }, { status: 201 })
    })
  )
)
```

### 6.2 Middleware Composition

```typescript
// src/server/middleware/auth.middleware.ts
export function withAuth(handler: Function) {
  return async (req: NextRequest, ctx?: any) => {
    const session = await getSession(req)
    if (!session) {
      return NextResponse.json(
        { success: false, error: { code: 'AUTH_SESSION_EXPIRED', message: '...' } },
        { status: 401 }
      )
    }
    return handler(req, { ...ctx, user: session.user })
  }
}

// src/server/middleware/rbac.middleware.ts
export function withRBAC(allowedRoles: Role[], handler: Function) {
  return async (req: NextRequest, ctx: any) => {
    const userRoles = ctx.user.roles
    const hasPermission = allowedRoles.some(role => userRoles.includes(role))
    if (!hasPermission) {
      return NextResponse.json(
        { success: false, error: { code: 'RBAC_FORBIDDEN', message: '...' } },
        { status: 403 }
      )
    }
    return handler(req, ctx)
  }
}
```

### 6.3 API Response Contract

```typescript
// Success response
interface ApiSuccessResponse<T> {
  success: true
  data: T
  meta?: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

// Error response
interface ApiErrorResponse {
  success: false
  error: {
    code: string        // Machine-readable error code
    message: string     // Human-readable message
    details?: unknown   // Validation errors, etc.
  }
}
```

### 6.4 Request Validation

```typescript
// Shared Zod schemas — used in BOTH frontend forms and API validation

// Example: src/lib/validations/payroll.ts
import { z } from 'zod'

export const createPayrollRunSchema = z.object({
  payPeriodMonth: z.number().int().min(1).max(12),
  payPeriodYear: z.number().int().min(2020).max(2030),
})

export const updateEntriesSchema = z.object({
  entries: z.array(z.object({
    employeeProfileId: z.string().uuid(),
    overtime: z.number().min(0),
    bonus: z.number().min(0),
  }))
})

export const rejectPayrollSchema = z.object({
  reason: z.string().min(10, 'Rejection reason must be at least 10 characters'),
})
```

### 6.5 Pagination

| Parameter | Default | Max | Format |
|---|---|---|---|
| `page` | 1 | — | Query param |
| `pageSize` | 20 | 100 | Query param |
| `sortBy` | `created_at` | — | Query param |
| `sortOrder` | `desc` | — | Query param (`asc` or `desc`) |
| `search` | — | — | Query param (free text) |
| `filter` | — | — | Query param (key=value pairs) |

---

## 7. Frontend Architecture

### 7.1 Component Hierarchy

```
app/
├── layout.tsx                          # <html>, <body>, global providers
│   └── AuthProvider                    # Session context
│       └── QueryProvider               # TanStack Query context
│
├── (auth)/layout.tsx                   # Centered card layout
│   └── page.tsx                        # Login / Forgot Password
│
└── (dashboard)/layout.tsx              # Sidebar + Topbar + Main
    ├── Sidebar.tsx
    │   ├── Logo
    │   ├── Navigation items (role-filtered)
    │   └── User avatar + logout
    ├── Topbar.tsx
    │   ├── Page title
    │   ├── Search (optional)
    │   └── Notifications bell (future)
    └── <main>
        └── {children}                  # Page content
```

### 7.2 State Management Strategy

| State Type | Solution | Examples |
|---|---|---|
| Server state | TanStack Query | Employee list, payroll runs, audit logs |
| Form state | React Hook Form + Zod | Employee form, payroll entry form |
| UI state | React useState | Modal open/close, sidebar collapsed |
| Auth state | Auth.js session (via `useSession`) | Current user, roles |
| URL state | Next.js searchParams | Filters, pagination |

### 7.3 Data Fetching Pattern

```typescript
// Server Component (default in Next.js App Router)
// Used for: Dashboard pages, list views

// src/app/(dashboard)/employees/page.tsx
import { prisma } from '@/lib/prisma'
import { getServerSession } from '@/lib/auth'

export default async function EmployeesPage() {
  const session = await getServerSession()
  const employees = await prisma.employeeProfile.findMany({
    where: { isActive: true },
    include: { department: true, user: { select: { firstName: true, lastName: true, email: true } } },
  })

  return <EmployeeList employees={employees} />
}
```

```typescript
// Client Component
// Used for: Interactive tables, forms, real-time updates

// src/components/employees/EmployeeList.tsx
'use client'

import { useQuery } from '@tanstack/query'
import { DataTable } from '@/components/shared/DataTable'

export function EmployeeList({ employees }) {
  // For real-time updates / refetching:
  const { data, isLoading } = useQuery({
    queryKey: ['employees'],
    queryFn: () => fetch('/api/employees').then(r => r.json()),
    initialData: employees,  // Hydrate from server
  })

  return <DataTable data={data} columns={columns} />
}
```

### 7.4 Role-Based UI Rendering

```typescript
// src/components/layout/Sidebar.tsx
// Navigation items filtered by user roles

const navigation = [
  { name: 'Dashboard', href: '/dashboard', roles: ['*'] },  // All roles
  { name: 'Employees', href: '/employees', roles: ['ADMIN'] },
  { name: 'Payroll Runs', href: '/payroll', roles: ['PAYROLL_OFFICER', 'PAYROLL_ADMIN', 'ADMIN'] },
  { name: 'My Payslips', href: '/payslips', roles: ['*'] },  // All (sees own only)
  { name: 'Departments', href: '/departments', roles: ['ADMIN', 'PAYROLL_ADMIN', 'PAYROLL_OFFICER'] },
  { name: 'Tax Rules', href: '/tax-rules', roles: ['PAYROLL_ADMIN'] },
  { name: 'Users', href: '/users', roles: ['SUPER_ADMIN'] },
  { name: 'Audit Log', href: '/audit-log', roles: ['SUPER_ADMIN'] },
]

// Component filters items based on session.user.roles
```

### 7.5 Form Handling Pattern

```typescript
// React Hook Form + Zod validation
// Same Zod schema used on client AND server

'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createEmployeeSchema } from '@/lib/validations/employee'
import { useMutation } from '@tanstack/query'

export function CreateEmployeeForm() {
  const form = useForm({
    resolver: zodResolver(createEmployeeSchema),
    defaultValues: { firstName: '', lastName: '', email: '', ... },
  })

  const mutation = useMutation({
    mutationFn: (data) => fetch('/api/employees', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => { /* redirect, invalidate cache */ },
  })

  return (
    <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))}>
      {/* Form fields */}
    </form>
  )
}
```

### 7.6 Error Handling (Frontend)

| Error Type | Handling |
|---|---|
| API 4xx | Toast notification with error message from response |
| API 5xx | Toast notification + Sentry error report |
| Form validation | Inline field errors (React Hook Form) |
| Network error | Retry button + offline indicator |
| Auth error (401) | Redirect to login page |
| Forbidden (403) | "Access denied" page |

---

## 8. PDF Generation Architecture

### 8.1 Technology Choice

**`@react-pdf/renderer`** — generates PDFs from React components. No headless browser needed.

### 8.2 Payslip PDF Template

```typescript
// src/lib/pdf.tsx
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

// Payslip layout:
// ┌──────────────────────────────────────┐
// │  COMPANY LOGO    PAYSLIP             │
// │  ─────────────────────────────────   │
// │  Employee: John Doe   Code: EMP-001  │
// │  Period: January 2026                │
// │  Department: Engineering             │
// │  ─────────────────────────────────   │
// │  EARNINGS              DEDUCTIONS    │
// │  Base Salary: 5000    Tax: -800      │
// │  Overtime:    500      Other: -50     │
// │  Bonus:       0                       │
// │  ─────────────────────────────────   │
// │  GROSS PAY:   5500    TOTAL: -850    │
// │                                      │
// │  ═══════════════════════════════════ │
// │  NET PAY:     4650                   │
// │  ═══════════════════════════════════ │
// │                                      │
// │  Bank: First National Bank           │
// │  Account: ****1234                   │
// └──────────────────────────────────────┘
```

### 8.3 Generation Pipeline

```
Admin approves payroll run
  │
  ▼
System fetches all PayrollRunEntries for the run
  │
  ▼
For each entry:
  ├── 1. Fetch EmployeeProfile (name, code, department, bank details)
  ├── 2. Fetch PayrollRun (period, totals)
  ├── 3. Render <PayslipDocument> component to buffer
  ├── 4. Upload PDF buffer to Supabase Storage
  │      Path: payslips/{year}/{month}/{employee_code}.pdf
  ├── 5. Create Payslip record in DB
  │      (payroll_run_id, employee_profile_id, pdf_storage_path)
  └── 6. Queue email with PDF attachment
```

### 8.4 Storage Structure

```
Supabase Storage
└── payslips/
    └── 2026/
        └── 01/
            ├── EMP-001.pdf
            ├── EMP-002.pdf
            └── ...
```

---

## 9. Email Architecture

### 9.1 Provider: Resend

| Configuration | Value |
|---|---|
| Provider | Resend |
| Plan | Free (100 emails/day) → upgrade as needed |
| Attachment support | Yes (PDF, max 10MB) |
| From address | `payslips@anviflow.yourdomain.com` |

### 9.2 Email Templates

| Template | Trigger | Content |
|---|---|---|
| Password Reset | User requests reset | Reset link with token |
| Payroll Submitted | Officer submits run | "Payroll for [Month Year] submitted for approval" |
| Payroll Approved | Admin approves run | "Payroll for [Month Year] approved" |
| Payroll Rejected | Admin rejects run | "Payroll rejected. Reason: [reason]" |
| Payslip Ready | Payslip generated | PDF attached, "Your payslip for [Month Year] is ready" |

### 9.3 Email Delivery Pipeline

```
Trigger event (e.g., payroll approved)
  │
  ▼
Email Service creates email job per recipient
  │
  ▼
For each employee in payroll run:
  ├── 1. Fetch employee email
  ├── 2. Fetch payslip PDF from storage
  ├── 3. Send email via Resend API
  │      ├── To: employee@company.com
  │      ├── Subject: "Your Payslip - January 2026"
  │      ├── Body: HTML template
  │      └── Attachment: payslip.pdf
  ├── 4. Update Payslip record (email_sent = true, email_sent_at = now)
  └── 5. On failure:
         ├── Retry up to 3 times (exponential backoff: 1min, 5min, 15min)
         ├── Log failure in audit trail
         └── Mark email_sent = false for manual retry
```

### 9.4 Retry Strategy

| Attempt | Delay | Action |
|---|---|---|
| 1st | Immediate | Send |
| 2nd | 1 minute | Retry on failure |
| 3rd | 5 minutes | Retry on failure |
| 4th | 15 minutes | Final retry |
| After 4th | — | Mark as failed, alert admin |

---

## 10. Deployment Architecture

### 10.1 Environment Setup

| Environment | Purpose | URL |
|---|---|---|
| Development | Local development | `localhost:3000` |
| Preview | PR preview deployments | `pr-{number}.anviflow.vercel.app` |
| Staging | Pre-production testing | `staging.anviflow.vercel.app` |
| Production | Live application | `app.anviflow.com` |

### 10.2 Deployment Pipeline

```
Developer pushes to feature branch
  │
  ▼
GitHub Actions / Vercel Bot
  ├── 1. Lint + Type Check
  ├── 2. Unit Tests
  ├── 3. Integration Tests
  │
  ├── PASS → Deploy Preview (Vercel)
  │         └── Run E2E tests against preview
  │
  └── FAIL → Block PR, notify developer
              │
              ▼ (after fix)
              Back to step 1

PR merged to main
  │
  ▼
  ├── 1. All tests pass
  ├── 2. Deploy to Staging (automatic)
  ├── 3. Smoke tests on Staging
  │
  ├── PASS → Manual approval gate
  │         └── Deploy to Production
  │
  └── FAIL → Block, notify team
```

### 10.3 Vercel Configuration

```typescript
// next.config.ts
const config = {
  // Serverless function config
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',  // For file uploads if needed
    },
  },

  // Headers for security
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        ],
      },
    ]
  },
}
```

### 10.4 Environment Variables

| Variable | Environment | Purpose |
|---|---|---|
| `DATABASE_URL` | All | PostgreSQL connection string |
| `AUTH_SECRET` | All | Auth.js JWT signing secret |
| `AUTH_URL` | All | Application base URL |
| `RESEND_API_KEY` | All | Resend email service key |
| `RESEND_FROM_EMAIL` | All | Sender email address |
| `SUPABASE_URL` | All | Supabase project URL |
| `SUPABASE_ANON_KEY` | All | Supabase public API key |
| `SUPABASE_SERVICE_ROLE_KEY` | All | Supabase admin key (server-side only) |
| `ENCRYPTION_KEY` | All | AES-256 key for bank details |
| `NEXT_PUBLIC_APP_URL` | All | Client-side app URL |
| `SENTRY_DSN` | Staging, Prod | Sentry error tracking DSN |

---

## 11. Infrastructure & DevOps

### 11.1 Infrastructure Components

```
┌────────────────────────────────────────────────────────────┐
│                    VERCEL (Hosting)                         │
│  ┌──────────┐  ┌──────────────────┐  ┌────────────────┐  │
│  │  Next.js  │  │  Edge Network    │  │  Serverless    │  │
│  │  App      │  │  (CDN, SSL)      │  │  Functions     │  │
│  └──────────┘  └──────────────────┘  └────────────────┘  │
└────────────────────────────────────────────────────────────┘
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│  Supabase    │ │  Resend      │ │  Sentry      │
│  (DB+Storage)│ │  (Email)     │ │  (Errors)    │
└──────────────┘ └──────────────┘ └──────────────┘
```

### 11.2 CI/CD Pipeline

| Tool | Purpose |
|---|---|
| GitHub | Source control + PR management |
| GitHub Actions | CI pipeline (lint, test, type-check) |
| Vercel | CD pipeline (auto-deploy on merge) |
| Supabase CLI | Database migrations in production |

### 11.3 Branch Strategy

| Branch | Purpose | Deploys to |
|---|---|---|
| `main` | Production-ready code | Staging → Production |
| `feature/*` | Feature development | Preview (per-PR) |
| `fix/*` | Bug fixes | Preview (per-PR) |
| `release/*` | Release preparation | Staging |

### 11.4 Secrets Management

| Secret | Storage |
|---|---|
| `DATABASE_URL` | Vercel Environment Variables |
| `AUTH_SECRET` | Vercel Environment Variables |
| `RESEND_API_KEY` | Vercel Environment Variables |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel Environment Variables |
| `ENCRYPTION_KEY` | Vercel Environment Variables |
| `SENTRY_DSN` | Vercel Environment Variables |

**Rules:**
- Never commit secrets to git
- Never log secrets
- Rotate quarterly
- Use `SUPABASE_SERVICE_ROLE_KEY` only in server-side code
- `SUPABASE_ANON_KEY` safe for client-side (with RLS)

---

## 12. Performance & Scalability

### 12.1 Performance Targets

| Metric | Target | Strategy |
|---|---|---|
| Initial page load | < 2s | SSR + static generation where possible |
| API response (p95) | < 500ms | Indexed queries, connection pooling |
| PDF generation (per payslip) | < 3s | In-memory rendering, no disk I/O |
| Email batch (500 employees) | < 30 min | Parallel sending with rate limiting |
| Database query (p95) | < 100ms | Proper indexing, query optimization |

### 12.2 Optimization Strategies

| Area | Strategy |
|---|---|
| Database queries | Use Prisma `select` to fetch only needed fields. Avoid N+1 with `include`. |
| Connection pooling | Prisma's built-in connection pool (default: connections = CPU cores * 2 + 1) |
| Caching | TanStack Query for client-side caching. Server-side: not needed at MVP scale. |
| Static generation | Login page, forgot password page can be statically generated |
| Image optimization | Next.js `<Image>` for logo/assets |
| Bundle size | Tree-shaking, dynamic imports for heavy components (PDF viewer, charts) |

### 12.3 Scalability Considerations (Post-MVP)

| Concern | Current (MVP) | Future Scale |
|---|---|---|
| Database | Single PostgreSQL (Supabase) | Read replicas for reporting |
| File storage | Supabase Storage | S3 with CDN |
| PDF generation | Synchronous per-request | Background job queue (BullMQ + Redis) |
| Email sending | Sequential with rate limit | Queue-based with worker processes |
| Auth sessions | JWT (stateless) | Add Redis for session revocation |
| Monitoring | Vercel Analytics + Sentry | APM (Datadog, New Relic) |

---

## 13. Monitoring & Observability

### 13.1 Monitoring Stack

| Tool | Purpose | Tier |
|---|---|---|
| Vercel Analytics | Web vitals, page performance | Free |
| Sentry | Error tracking, exception monitoring | Free tier |
| Supabase Dashboard | Database performance, connection count | Free |
| Resend Dashboard | Email delivery rates, bounces | Free |
| Custom audit trail | Business logic audit (payroll actions) | Built-in |

### 13.2 Key Metrics to Monitor

| Category | Metric | Alert Threshold |
|---|---|---|
| **Availability** | Uptime | < 99.5% in any rolling 24h |
| **Performance** | API response time (p95) | > 1s sustained |
| **Errors** | Sentry error rate | > 10 errors/hour |
| **Database** | Connection count | > 80% of pool limit |
| **Database** | Query duration (p95) | > 500ms |
| **Email** | Delivery failure rate | > 5% of batch |
| **Email** | Batch completion time | > 1 hour for full payroll |
| **Auth** | Failed login attempts | Spike > 50/hour (possible attack) |

### 13.3 Logging Strategy

| Log Type | Destination | Retention |
|---|---|---|
| Application logs | Vercel Function Logs | 7 days |
| Error logs | Sentry | 90 days |
| Audit trail | PostgreSQL (AuditLog table) | 7 years |
| Access logs | Vercel Edge Logs | 7 days |

### 13.4 Alerting

| Alert | Channel | Trigger |
|---|---|---|
| Application error spike | Email + Slack | > 10 errors/hour |
| Database connection pool exhaustion | Email | > 80% utilization |
| Email delivery failure | Email | > 5% failure rate |
| Deployment failure | GitHub PR status | CI/CD pipeline failure |
| SSL certificate expiry | Email | 30 days before expiry |

---

## Appendix A: File Naming Conventions

| Type | Convention | Example |
|---|---|---|
| Components | PascalCase | `EmployeeList.tsx` |
| Pages | kebab-case directories, `page.tsx` | `employees/new/page.tsx` |
| API routes | kebab-case directories, `route.ts` | `payroll-runs/[id]/approve/route.ts` |
| Services | camelCase | `payroll.service.ts` |
| Middleware | camelCase | `auth.middleware.ts` |
| Validations | camelCase | `payroll.ts` |
| Types | PascalCase (interfaces) | `PayrollRun`, `EmployeeProfile` |
| Constants | SCREAMING_SNAKE_CASE | `PAYROLL_STATUS`, `ROLES` |
| Database tables | snake_case | `payroll_runs`, `employee_profiles` |
| DB columns | snake_case | `pay_period_month`, `created_at` |

## Appendix B: TypeScript Type Exports

```typescript
// src/types/index.ts
// Centralized type definitions

export type PayrollStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'COMPLETED'
export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'PAYROLL_ADMIN' | 'PAYROLL_OFFICER' | 'MANAGER' | 'EMPLOYEE'
export type TaxType = 'FLAT_RATE' | 'PROGRESSIVE'

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  isActive: boolean
  roles: Role[]
}

export interface EmployeeProfile {
  id: string
  userId: string
  employeeCode: string
  departmentId: string | null
  jobTitle: string
  hireDate: string
  baseSalary: number
  bankName: string | null
  bankAccountNumber: string | null  // Decrypted in memory only
  isActive: boolean
  user: Pick<User, 'firstName' | 'lastName' | 'email'>
  department?: Department
}

export interface PayrollRun {
  id: string
  payPeriodMonth: number
  payPeriodYear: number
  status: PayrollStatus
  initiatedBy: string
  approvedBy: string | null
  rejectionReason: string | null
  totalGross: number | null
  totalDeductions: number | null
  totalNet: number | null
  employeeCount: number | null
  entries?: PayrollRunEntry[]
}

export interface PayrollRunEntry {
  id: string
  payrollRunId: string
  employeeProfileId: string
  baseSalary: number
  overtime: number
  bonus: number
  grossPay: number
  taxAmount: number
  otherDeductions: number
  totalDeductions: number
  netPay: number
  employee?: EmployeeProfile
}

export interface Payslip {
  id: string
  payrollRunId: string
  employeeProfileId: string
  pdfStoragePath: string | null
  emailSent: boolean
  emailSentAt: string | null
  payrollRun?: PayrollRun
}

export interface AuditLog {
  id: string
  userId: string | null
  action: string
  entityType: string
  entityId: string
  oldValue: Record<string, unknown> | null
  newValue: Record<string, unknown> | null
  ipAddress: string | null
  createdAt: string
  user?: Pick<User, 'firstName' | 'lastName' | 'email'>
}
```

---

*End of Architectural Specification*
