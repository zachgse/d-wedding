export default function AdminLoading() {
  return (
    <div
      className="mx-auto flex max-w-5xl animate-pulse flex-col gap-6"
      aria-busy
      aria-label="Loading"
    >
      <div className="h-9 w-48 rounded bg-surface-muted" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-lg bg-surface-muted" />
        ))}
      </div>
    </div>
  );
}
