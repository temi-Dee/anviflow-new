"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, Select } from "@/components/ui/field";
import { api, ApiClientError } from "@/lib/api-client";
import type { Department } from "@/types";

type EmployeeFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  employeeCode: string;
  jobTitle: string;
  hireDate: string;
  baseSalary: number | null;
  departmentId: string | null;
  bankName: string | null;
  bankAccountNumber: string | null;
  bankRoutingNumber: string | null;
};

export function EmployeeForm({
  departments,
  employeeId,
  initial,
}: {
  departments: Department[];
  employeeId?: string;
  initial?: EmployeeFormValues;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const form = new FormData(event.currentTarget);
    const payload = {
      firstName: String(form.get("firstName") ?? ""),
      lastName: String(form.get("lastName") ?? ""),
      email: String(form.get("email") ?? ""),
      employeeCode: String(form.get("employeeCode") ?? ""),
      jobTitle: String(form.get("jobTitle") ?? ""),
      hireDate: String(form.get("hireDate") ?? ""),
      baseSalary: String(form.get("baseSalary") ?? ""),
      departmentId: String(form.get("departmentId") ?? ""),
      bankName: String(form.get("bankName") ?? ""),
      bankAccountNumber: String(form.get("bankAccountNumber") ?? ""),
      bankRoutingNumber: String(form.get("bankRoutingNumber") ?? ""),
    };

    try {
      if (employeeId) {
        await api(`/api/employees/${employeeId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        router.push(`/employees/${employeeId}`);
        router.refresh();
        return;
      }

      const created = await api<{ id: string; temporaryPassword?: string }>("/api/employees", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setTemporaryPassword(created.temporaryPassword ?? null);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to save this employee.");
    } finally {
      setPending(false);
    }
  }

  if (temporaryPassword) {
    return (
      <div className="pay-packet max-w-2xl p-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-clasp">Temporary password</p>
        <h2 className="mt-1 font-display text-2xl">Employee packet issued</h2>
        <p className="mt-2 text-sm text-mist">
          Share this password once. It will not be shown again. The employee should change it after first login.
        </p>
        <p className="mt-4 bg-stub px-4 py-3 font-mono text-lg tracking-wide">{temporaryPassword}</p>
        <Link href="/employees" className="mt-5 inline-flex h-10 items-center bg-ink px-4 text-sm text-packet">
          Back to employees
        </Link>
      </div>
    );
  }

  return (
    <form className="pay-packet grid max-w-2xl gap-4 p-6" onSubmit={onSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name">
          <Input name="firstName" defaultValue={initial?.firstName} required />
        </Field>
        <Field label="Last name">
          <Input name="lastName" defaultValue={initial?.lastName} required />
        </Field>
      </div>
      <Field label="Work email">
        <Input name="email" type="email" defaultValue={initial?.email} required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Employee code">
          <Input name="employeeCode" defaultValue={initial?.employeeCode} required />
        </Field>
        <Field label="Job title">
          <Input name="jobTitle" defaultValue={initial?.jobTitle} required />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Hire date">
          <Input name="hireDate" type="date" defaultValue={initial?.hireDate} required />
        </Field>
        <Field label="Base salary">
          <Input
            name="baseSalary"
            type="number"
            min={0}
            step="0.01"
            defaultValue={initial?.baseSalary ?? ""}
            required={!employeeId}
          />
        </Field>
      </div>
      <Field label="Department">
        <Select name="departmentId" defaultValue={initial?.departmentId ?? ""}>
          <option value="">Unassigned</option>
          {departments.map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </Select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Bank name">
          <Input name="bankName" defaultValue={initial?.bankName ?? ""} />
        </Field>
        <Field label="Account number">
          <Input name="bankAccountNumber" defaultValue={initial?.bankAccountNumber ?? ""} />
        </Field>
        <Field label="Routing number">
          <Input name="bankRoutingNumber" defaultValue={initial?.bankRoutingNumber ?? ""} />
        </Field>
      </div>
      {error ? <p className="text-sm text-alert">{error}</p> : null}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : employeeId ? "Save changes" : "Save employee"}
        </Button>
        <Link href={employeeId ? `/employees/${employeeId}` : "/employees"} className="inline-flex h-10 items-center px-4 text-sm text-mist hover:text-ink">
          Cancel
        </Link>
      </div>
    </form>
  );
}
