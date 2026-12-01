"use client";

import { MotionConfig, Reorder, useDragControls } from "motion/react";
import { useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";

import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";

export interface SortableListProps<Item> {
  items: readonly Item[];
  onReorder: (items: Item[]) => void;
  getId: (item: Item) => string;
  /** A short name for an item, used in the announcements: "Moved Design review to position 2". */
  getLabel: (item: Item) => string;
  renderItem: (item: Item) => ReactNode;
  /** Accessible name for the list. */
  label: string;
  className?: string;
}

/**
 * A list you reorder by dragging a handle — or, with the handle focused, with
 * the arrow keys.
 *
 * Dragging starts only from the handle, so the rest of a row stays free for
 * text selection, links and buttons, and a touch scroll that happens to start on
 * a row still scrolls. The rows around the dragged one move aside on a spring,
 * and each keyboard move is announced with the item's new position.
 */
export function SortableList<Item>({
  items,
  onReorder,
  getId,
  getLabel,
  renderItem,
  label,
  className,
}: SortableListProps<Item>) {
  const [announcement, setAnnouncement] = useState("");

  function move(from: number, to: number) {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    if (moved === undefined) return;
    next.splice(to, 0, moved);
    onReorder(next);
    setAnnouncement(`Moved ${getLabel(moved)} to position ${to + 1} of ${items.length}.`);
  }

  return (
    <MotionConfig reducedMotion="user">
      <Reorder.Group
        axis="y"
        values={items as Item[]}
        onReorder={onReorder}
        aria-label={label}
        data-slot="sortable-list"
        className={cn("flex flex-col gap-1.5", className)}
      >
        {items.map((item, index) => (
          <Row
            key={getId(item)}
            item={item}
            label={getLabel(item)}
            position={index}
            count={items.length}
            onMove={(delta) => move(index, index + delta)}
          >
            {renderItem(item)}
          </Row>
        ))}
      </Reorder.Group>
      <p aria-live="assertive" className="sr-only">
        {announcement}
      </p>
    </MotionConfig>
  );
}

function Row<Item>({
  item,
  label,
  position,
  count,
  onMove,
  children,
}: {
  item: Item;
  label: string;
  position: number;
  count: number;
  onMove: (delta: number) => void;
  children: ReactNode;
}) {
  const controls = useDragControls();

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const delta = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
    if (!delta) return;
    event.preventDefault();
    onMove(delta);
    // The row remounts in its new place; keep the handle focused through it.
    const handle = event.currentTarget;
    requestAnimationFrame(() => handle.focus());
  }

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      transition={spring.gentle}
      whileDrag={{ scale: 1.02, zIndex: 10 }}
      className="relative flex items-center gap-2 rounded-2xl border border-border bg-card lit edge p-2"
    >
      <button
        type="button"
        aria-label={`Reorder ${label}, position ${position + 1} of ${count}. Use the up and down arrow keys.`}
        onPointerDown={(event) => controls.start(event)}
        onKeyDown={onKeyDown}
        className="grid h-8 w-6 shrink-0 cursor-grab touch-none place-items-center rounded-md text-text-tertiary hover:bg-accent hover:text-muted-foreground active:cursor-grabbing"
      >
        <svg viewBox="0 0 16 16" aria-hidden className="size-4" fill="currentColor">
          <circle cx="6" cy="4" r="1.1" />
          <circle cx="10" cy="4" r="1.1" />
          <circle cx="6" cy="8" r="1.1" />
          <circle cx="10" cy="8" r="1.1" />
          <circle cx="6" cy="12" r="1.1" />
          <circle cx="10" cy="12" r="1.1" />
        </svg>
      </button>
      <div className="min-w-0 flex-1">{children}</div>
    </Reorder.Item>
  );
}
