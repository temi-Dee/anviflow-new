import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-sm border border-rule bg-packet px-3 text-sm text-ink placeholder:text-mist",
        className,
      )}
      {...props}
    />
  );
}
