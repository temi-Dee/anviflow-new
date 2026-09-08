"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/constants";
import { cn, displayName, hasAnyRole } from "@/lib/utils";
import { logoutAction } from "@/server/actions/auth.actions";
import type { SessionUser } from "@/types";

export function Sidebar({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const items = NAV_ITEMS.filter((item) => hasAnyRole(user.roles, item.roles));

  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-rule bg-ink text-packet">
      <div className="px-5 py-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-clasp">Pay packet</p>
        <Link href="/" className="mt-1 block font-display text-2xl">
          AnviFlow
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-3">
        {items.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-sm px-3 py-2 text-sm transition-colors",
                active ? "bg-ink-soft text-packet" : "text-rule hover:bg-ink-soft hover:text-packet",
              )}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 px-5 py-4">
        <p className="text-sm">{displayName(user.firstName, user.lastName)}</p>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-clasp">
          {user.roles.join(" · ")}
        </p>
        <form action={logoutAction}>
          <button
            type="submit"
            className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-rule hover:text-packet"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
