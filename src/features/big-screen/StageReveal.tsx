import { clientEnv } from "@/lib/env.client";
import { thumbUrl } from "@/lib/image-url";
import type { RevealItem } from "@/lib/types";
import { ordinal } from "@/lib/winners";

export function StageReveal({ item }: { item: RevealItem }) {
  return (
    <div
      key={item.rank}
      className="flex min-h-dvh flex-col items-center justify-center gap-6 px-8 py-6"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={thumbUrl(item, clientEnv.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, 1920)}
        alt={`Winning photo, ${ordinal(item.rank)} place`}
        width={item.width}
        height={item.height}
        className="max-h-[75vh] max-w-full animate-stage-fade rounded-md object-contain"
      />
      <div className="flex animate-stage-rise flex-col items-center gap-2 text-center">
        <p className="text-[clamp(20px,2.5vw,40px)] font-semibold tracking-[0.12em] uppercase">
          {ordinal(item.rank)} place
        </p>
        <p className="font-heading text-[clamp(48px,6vw,112px)] leading-none">
          {item.name}
        </p>
      </div>
    </div>
  );
}
