import { cn } from "@/lib/utils";

export function Badge({
  className,
  tone = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  tone?: "default" | "ledger" | "clasp" | "alert";
}) {
  const tones = {
    default: "bg-stub text-mist",
    ledger: "bg-ledger/10 text-ledger",
    clasp: "bg-clasp/10 text-clasp-dark",
    alert: "bg-alert/10 text-alert",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.14em]",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
