import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";

export default function UsersPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Control"
        title="Users"
        description="Super Admin assigns roles. A user may hold more than one role; permissions are the union."
      />
      <EmptyState title="User directory not loaded" description="Connect the database, then seed the six role accounts." />
    </div>
  );
}
