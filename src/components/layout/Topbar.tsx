import { displayName } from "@/lib/utils";
import type { SessionUser } from "@/types";

export function Topbar({ user, title }: { user: SessionUser; title?: string }) {
  return (
    <header className="flex items-center justify-between border-b border-rule bg-packet px-6 py-4">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist">
          {title ?? "Current period"}
        </p>
        <p className="font-display text-lg text-ink">Payroll desk</p>
      </div>
      <div className="text-right">
        <p className="text-sm text-ink">{displayName(user.firstName, user.lastName)}</p>
        <p className="text-xs text-mist">{user.email}</p>
      </div>
    </header>
  );
}
