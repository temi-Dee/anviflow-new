import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";

export default function DepartmentsPage() {
  return (
    <div>
      <PageHeader eyebrow="Org" title="Departments" description="Used to group employees and later to scope Manager team views." />
      <EmptyState title="No departments" description="Seed data will create Engineering and Operations." />
    </div>
  );
}
