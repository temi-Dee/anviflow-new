import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("pay-packet overflow-hidden", className)} {...props} />;
}

export function CardStub({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("bg-stub px-5 py-3", className)} {...props} />;
}

export function CardBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-5 py-4", className)} {...props} />;
}
