import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";

export default function TaxRulesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Rules"
        title="Tax rules"
        description="Payroll Admin configures flat-rate or progressive brackets. Runs snapshot the amount at calculation time."
      />
      <EmptyState title="No tax rules" description="A default Federal Tax 2026 flat rule is included in the seed script." />
    </div>
  );
}
