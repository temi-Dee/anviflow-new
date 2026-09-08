import { Badge } from "@/components/ui/badge";
import type { PayrollStatus } from "@/types";

const tones: Record<PayrollStatus, "default" | "ledger" | "clasp" | "alert"> = {
  DRAFT: "default",
  PENDING_APPROVAL: "clasp",
  APPROVED: "ledger",
  REJECTED: "alert",
  COMPLETED: "ledger",
};

export function PayrollStatusBadge({ status }: { status: PayrollStatus }) {
  return <Badge tone={tones[status]}>{status.replaceAll("_", " ")}</Badge>;
}
