type Props = { count: number; onClick(): void };

export function NewPhotosPill({ count, onClick }: Props) {
  if (count === 0) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed top-16 left-1/2 z-30 h-12 -translate-x-1/2 animate-pill-in rounded-full bg-brand px-5 text-sm font-medium text-brand-ink shadow-modal"
    >
      {count} new {count === 1 ? "photo" : "photos"}
    </button>
  );
}
