"use client";

type Props = { data: { start: number; count: number }[] };

const formatHour = new Intl.DateTimeFormat("en-US", { hour: "numeric" });

export function UploadsChart({ data }: Props) {
  if (data.length === 0) return <p className="text-sm text-ink-muted">No uploads yet.</p>;
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <ul aria-label="Uploads per hour" className="flex h-40 items-end gap-1">
      {data.map((d) => (
        <li
          key={d.start}
          className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
        >
          <span className="text-[11px] text-ink-muted tabular-nums">{d.count}</span>
          <span
            className="w-full rounded-t bg-brand"
            style={{ height: `${(d.count / max) * 100}%`, minHeight: d.count ? 4 : 1 }}
          />
          <time
            suppressHydrationWarning
            className="text-[11px] text-ink-muted"
            dateTime={new Date(d.start).toISOString()}
          >
            {formatHour.format(d.start)}
          </time>
        </li>
      ))}
    </ul>
  );
}
