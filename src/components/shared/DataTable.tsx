export function DataTable({
  columns,
  empty,
}: {
  columns: string[];
  empty: React.ReactNode;
}) {
  return (
    <div className="pay-packet overflow-hidden">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] border-b border-rule bg-stub px-4 py-2">
        {columns.map((column) => (
          <span key={column} className="font-mono text-[11px] uppercase tracking-[0.16em] text-mist">
            {column}
          </span>
        ))}
      </div>
      <div className="p-4">{empty}</div>
    </div>
  );
}
