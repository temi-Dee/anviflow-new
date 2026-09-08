import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";

export default function PayslipsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Packet"
        title="My payslips"
        description="Employees and staff with profiles only see their own history. Other people's packets never appear in this list."
      />
      <EmptyState
        title="No payslips yet"
        description="Approved runs will generate a PDF per employee and store it for download."
      />
    </div>
  );
}
