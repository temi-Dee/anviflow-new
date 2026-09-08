export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="pay-packet px-6 py-12 text-center">
      <div className="mx-auto mb-4 h-px w-24 bg-[repeating-linear-gradient(90deg,#a67c2d_0_6px,transparent_6px_12px)]" />
      <h2 className="font-display text-xl text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-mist">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
