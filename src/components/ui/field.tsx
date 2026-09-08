import { cn } from "@/lib/utils";

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-mono text-[11px] uppercase tracking-[0.16em] text-mist">{label}</span>
      {children}
    </label>
  );
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn("h-10 w-full rounded-sm border border-rule bg-packet px-3 text-sm text-ink", className)}
      {...props}
    >
      {children}
    </select>
  );
}
