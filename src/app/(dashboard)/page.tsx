import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardStub } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/PageHeader";
import { getCurrentUser } from "@/lib/auth";
import { hasAnyRole } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const cards = [
    {
      show: hasAnyRole(user.roles, ["PAYROLL_OFFICER", "PAYROLL_ADMIN", "ADMIN"]),
      eyebrow: "Cycle",
      title: "Payroll runs",
      body: "Draft, submit, and approve monthly pay periods from this desk.",
    },
    {
      show: hasAnyRole(user.roles, ["ADMIN"]),
      eyebrow: "People",
      title: "Employees",
      body: "Create and deactivate employee records without exposing salary to other roles.",
    },
    {
      show: true,
      eyebrow: "Packet",
      title: "My payslips",
      body: "Every signed-in role can open only their own approved payslips.",
    },
    {
      show: hasAnyRole(user.roles, ["SUPER_ADMIN"]),
      eyebrow: "Control",
      title: "Users & audit",
      body: "Role assignment and the immutable action log live behind Super Admin.",
    },
  ].filter((card) => card.show);

  return (
    <div>
      <PageHeader
        eyebrow="Home desk"
        title={`Hello, ${user.firstName}`}
        description="Draft a payroll run, submit it for approval, then issue payslips from an approved period."
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {user.roles.map((role) => (
          <Badge key={role} tone="clasp">
            {role.replaceAll("_", " ")}
          </Badge>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardStub>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-clasp">{card.eyebrow}</p>
            </CardStub>
            <div className="perforation bg-packet" />
            <CardBody>
              <h2 className="font-display text-2xl">{card.title}</h2>
              <p className="mt-2 text-sm text-mist">{card.body}</p>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}
