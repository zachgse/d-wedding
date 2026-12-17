import { clientEnv } from "@/lib/env.client";
import { thumbUrl } from "@/lib/image-url";
import type { RevealItem } from "@/lib/types";
import { ordinal } from "@/lib/winners";

export function StageFinale({ items }: { items: RevealItem[] }) {
  const ranked = [...items].sort((a, b) => a.rank - b.rank);
  return (
    <div className="flex min-h-dvh flex-col gap-[2vh] p-[3vw]">
      <h1 className="text-center font-heading text-[clamp(28px,3vw,56px)] leading-tight">
        {clientEnv.NEXT_PUBLIC_COUPLE_NAMES}
      </h1>
      <ol
        className="grid flex-1 grid-cols-2 gap-[2vw] md:grid-cols-4"
        aria-label="Winners"
      >
        {ranked.map((item) => (
          <li
            key={item.rank}
            className={`flex animate-stage-fade flex-col gap-2 ${item.rank === 1 ? "col-span-2 row-span-2" : ""}`}
          >
            <div className="flex flex-1 items-center justify-center overflow-hidden rounded-md bg-surface-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={thumbUrl(
                  item,
                  clientEnv.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
                  item.rank === 1 ? 1200 : 600,
                )}
                alt={`Winning photo, ${ordinal(item.rank)} place`}
                width={item.width}
                height={item.height}
                className={`w-full object-contain ${item.rank === 1 ? "max-h-[46vh]" : "max-h-[20vh]"}`}
              />
            </div>
            <p className="text-[clamp(14px,1.4vw,24px)] font-semibold tracking-[0.12em] uppercase">
              {ordinal(item.rank)} place
            </p>
            <p className="font-heading text-[clamp(24px,2.6vw,48px)] leading-none">
              {item.name}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
