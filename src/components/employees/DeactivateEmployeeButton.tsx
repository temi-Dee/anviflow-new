"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { api, ApiClientError } from "@/lib/api-client";

export function DeactivateEmployeeButton({ employeeId, name }: { employeeId: string; name: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function confirm() {
    setPending(true);
    setError(null);
    try {
      await api(`/api/employees/${employeeId}`, { method: "DELETE" });
      router.push("/employees");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to deactivate this employee.");
      setPending(false);
    }
  }

  return (
    <>
      <Button variant="danger" type="button" onClick={() => setOpen(true)}>
        Deactivate
      </Button>
      {open ? (
        <ConfirmDialog
          title="Deactivate employee"
          description={`${name} will lose access immediately and drop out of the next payroll draft. This does not delete historical payslips.`}
          confirmLabel={pending ? "Deactivating…" : "Deactivate"}
          onCancel={() => setOpen(false)}
          onConfirm={confirm}
        />
      ) : null}
      {error ? <p className="mt-2 text-sm text-alert">{error}</p> : null}
    </>
  );
}
