import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";

export default function AuditLogPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Trail"
        title="Audit log"
        description="Write actions are immutable. Super Admin is the only role that can list the full log."
      />
      <EmptyState title="No events yet" description="Audit middleware is in the request path and will persist in the next slice." />
    </div>
  );
}
