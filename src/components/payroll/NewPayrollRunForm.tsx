"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, Select } from "@/components/ui/field";
import { api, ApiClientError } from "@/lib/api-client";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function NewPayrollRunForm() {
  const router = useRouter();
  const now = useMemo(() => new Date(), []);
  const [error, setError] = useState<string | null>(null);
  const [existingId, setExistingId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setExistingId(null);
    setPending(true);

    const form = new FormData(event.currentTarget);
    const payload = {
      payPeriodMonth: Number(form.get("payPeriodMonth")),
      payPeriodYear: Number(form.get("payPeriodYear")),
    };

    try {
      const created = await api<{ id: string }>("/api/payroll-runs", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      router.push(`/payroll/${created.id}`);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
        const details = err.details as { id?: string } | undefined;
        if (details?.id) setExistingId(details.id);
      } else {
        setError("Unable to open a payroll draft.");
      }
      setPending(false);
    }
  }

  return (
    <form className="pay-packet grid max-w-lg gap-4 p-6" onSubmit={onSubmit}>
      <Field label="Month">
        <Select name="payPeriodMonth" defaultValue={String(now.getMonth() + 1)} required>
          {MONTHS.map((month, index) => (
            <option key={month} value={index + 1}>
              {month}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Year">
        <Input name="payPeriodYear" type="number" min={2020} max={2030} defaultValue={now.getFullYear()} required />
      </Field>
      {error ? <p className="text-sm text-alert">{error}</p> : null}
      {existingId ? (
        <Button variant="secondary" type="button" onClick={() => router.push(`/payroll/${existingId}`)}>
          Open existing run
        </Button>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Creating draft…" : "Create draft"}
      </Button>
    </form>
  );
}
