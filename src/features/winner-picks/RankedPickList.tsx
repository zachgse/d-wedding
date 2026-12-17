"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ArrowDown, ArrowUp, GripVertical, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clientEnv } from "@/lib/env.client";
import { thumbUrl } from "@/lib/image-url";
import { ordinal } from "@/lib/winners";
import type { BlindPhoto } from "@/lib/types";

type Props = {
  photos: BlindPhoto[];
  readOnly: boolean;
  onReorder(ids: string[]): void;
  onRemove(id: string): void;
};

type RowProps = {
  photo: BlindPhoto;
  index: number;
  count: number;
  readOnly: boolean;
  onMove(from: number, to: number): void;
  onRemove(id: string): void;
};

function Row({ photo, index, count, readOnly, onMove, onRemove }: RowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: photo.id,
    disabled: readOnly,
  });
  const rank = ordinal(index + 1);
  return (
    <li
      ref={setNodeRef}
      style={{
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : undefined,
        transition,
      }}
      className={`flex items-center gap-3 rounded-lg border bg-surface p-2 ${isDragging ? "z-10 shadow-modal" : ""}`}
    >
      <span className="w-12 text-center text-sm font-semibold text-brand tabular-nums">
        {rank}
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={thumbUrl(photo, clientEnv.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, 200)}
        alt={`Photo ranked ${rank}`}
        className="size-16 rounded-md object-cover"
      />
      <span className="flex-1" />
      {readOnly ? null : (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label={`Move ${rank} place up`}
            disabled={index === 0}
            onClick={() => onMove(index, index - 1)}
          >
            <ArrowUp />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label={`Move ${rank} place down`}
            disabled={index === count - 1}
            onClick={() => onMove(index, index + 1)}
          >
            <ArrowDown />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label={`Remove ${rank} place`}
            onClick={() => onRemove(photo.id)}
          >
            <X />
          </Button>
          <button
            ref={setActivatorNodeRef}
            type="button"
            aria-label={`Drag ${rank} place`}
            className="flex size-11 cursor-grab touch-none items-center justify-center rounded-md text-ink-muted"
            {...attributes}
            {...listeners}
          >
            <GripVertical aria-hidden />
          </button>
        </div>
      )}
    </li>
  );
}

export function RankedPickList({ photos, readOnly, onReorder, onRemove }: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const ids = photos.map((p) => p.id);

  function move(from: number, to: number) {
    onReorder(arrayMove(ids, from, to));
  }

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    move(ids.indexOf(String(active.id)), ids.indexOf(String(over.id)));
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ol className="flex flex-col gap-2" aria-label="Ranked winners">
          {photos.map((photo, index) => (
            <Row
              key={photo.id}
              photo={photo}
              index={index}
              count={photos.length}
              readOnly={readOnly}
              onMove={move}
              onRemove={onRemove}
            />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}
