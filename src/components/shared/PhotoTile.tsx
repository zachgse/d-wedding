import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
  footer?: ReactNode;
};

export function PhotoTile({
  src,
  alt,
  width,
  height,
  className,
  priority,
  footer,
}: Props) {
  return (
    <div className={cn("overflow-hidden", className)}>
      <div className="bg-surface-muted" style={{ aspectRatio: `${width} / ${height}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="size-full object-cover"
        />
      </div>
      {footer}
    </div>
  );
}
