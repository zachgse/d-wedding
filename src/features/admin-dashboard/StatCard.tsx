type Props = { label: string; value: number };

export function StatCard({ label, value }: Props) {
  return (
    <div className="rounded-lg border bg-surface p-4">
      <p className="text-sm text-ink-muted">{label}</p>
      <p className="mt-1 text-[32px] leading-none font-semibold tabular-nums">
        {value.toLocaleString("en-US")}
      </p>
    </div>
  );
}
