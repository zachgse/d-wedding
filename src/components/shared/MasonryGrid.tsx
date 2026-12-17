import type { ReactNode } from "react";

type Props<T> = {
  items: readonly T[];
  getKey(item: T): string;
  render(item: T): ReactNode;
};

export function MasonryGrid<T>({ items, getKey, render }: Props<T>) {
  return (
    <ul className="columns-2 gap-2 min-[1440px]:columns-5 md:columns-3 lg:columns-4">
      {items.map((item) => (
        <li key={getKey(item)} className="mb-2 break-inside-avoid">
          {render(item)}
        </li>
      ))}
    </ul>
  );
}
