import { initials } from "@/lib/usernames";
import { cn } from "@/lib/utils";

type Props = { name: string; size?: 32 | 40 };

export function InitialsAvatar({ name, size = 40 }: Props) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-surface-muted font-medium text-ink",
        size === 40 ? "size-10 text-sm" : "size-8 text-xs",
      )}
    >
      {initials(name)}
    </span>
  );
}
