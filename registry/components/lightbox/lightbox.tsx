"use client";

import { Dialog } from "@base-ui/react/dialog";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useId, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";

import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";

export interface LightboxImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface LightboxProps {
  images: readonly LightboxImage[];
  /** Accessible name for the gallery. */
  label: string;
  className?: string;
  /** Classes for each thumbnail button, e.g. a span for a featured image. */
  thumbClassName?: (index: number) => string | undefined;
}

/**
 * A gallery whose thumbnails open into a full-screen viewer — and the photo
 * itself flies from the grid into place, then flies back when you close it.
 *
 * The viewer is a Base UI dialog, so focus is trapped, the page is inert, Esc
 * closes it and focus returns to the thumbnail you opened. Inside it the arrow
 * keys and the thumbnail strip move between photos, and on touch a horizontal
 * swipe does. The flight is a shared layout animation between the thumbnail and
 * the viewer image; moving to another photo crossfades instead, so the grid
 * never sends a second image flying across the screen.
 */
/**
 * Whether a press landed on empty space in the viewer. The photo, its caption
 * and every control keep the viewer open; anything else is the "outside".
 */
function isBackdrop(target: EventTarget) {
  return target instanceof Element && !target.closest("img, button, a, [data-lightbox-content]");
}

export function Lightbox({ images, label, className, thumbClassName }: LightboxProps) {
  const id = useId();
  const [opened, setOpened] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const count = images.length;
  const image = images[current];

  function go(delta: number) {
    setCurrent((index) => (index + delta + count) % count);
  }

  // The popup fills the screen, so Base UI's own outside-press never fires: there
  // is no outside. A press counts only when it both starts and ends on empty
  // space, so a swipe that is released past the photo's edge — whose click
  // lands on the popup itself — never closes the viewer mid-gesture.
  const pressedBackdrop = useRef(false);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    pressedBackdrop.current = isBackdrop(event.target);
  }

  function onClick(event: MouseEvent<HTMLDivElement>) {
    if (pressedBackdrop.current && isBackdrop(event.target)) setOpened(null);
    pressedBackdrop.current = false;
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") go(1);
    else if (event.key === "ArrowLeft") go(-1);
    else return;
    event.preventDefault();
  }

  return (
    <MotionConfig reducedMotion="user" transition={spring.gentle}>
      <ul
        aria-label={label}
        data-slot="lightbox"
        className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3", className)}
      >
        {images.map((entry, index) => (
          <li key={entry.src} className={thumbClassName?.(index)}>
            <button
              type="button"
              onClick={() => {
                setCurrent(index);
                setOpened(index);
              }}
              className="group/thumb relative block size-full cursor-zoom-in overflow-hidden rounded-2xl bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <motion.img
                layoutId={`${id}-${index}`}
                src={entry.src}
                alt={entry.alt}
                className="size-full min-h-32 object-cover transition-[scale] duration-enter ease-entrance group-hover/thumb:scale-[1.04]"
                style={{ borderRadius: 16 }}
              />
            </button>
          </li>
        ))}
      </ul>

      <Dialog.Root open={opened !== null} onOpenChange={(open) => !open && setOpened(null)}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md transition-opacity duration-modal ease-modal data-[ending-style]:duration-fast data-[ending-style]:ease-exit data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
          <Dialog.Popup
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onClick={onClick}
            className="fixed inset-0 z-50 flex cursor-zoom-out flex-col text-white outline-none"
          >
            <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
              <Dialog.Title className="text-body-medium tabular-nums">
                {current + 1} <span className="text-white/50">/ {count}</span>
              </Dialog.Title>
              <Dialog.Close
                aria-label="Close"
                className="grid size-9 cursor-pointer place-items-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <svg viewBox="0 0 16 16" aria-hidden className="size-4">
                  <path
                    d="m4 4 8 8m0-8-8 8"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </Dialog.Close>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
              <AnimatePresence mode="popLayout" initial={false}>
                {image ? (
                  <motion.img
                    key={current}
                    // Only the photo that was opened shares its layout with the
                    // grid; any other one fades, so closing never flies a
                    // different photo back to a different tile.
                    layoutId={current === opened ? `${id}-${current}` : undefined}
                    src={image.src}
                    alt={image.alt}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.4}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -80) go(1);
                      else if (info.offset.x > 80) go(-1);
                    }}
                    initial={current === opened ? false : { opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    style={{ borderRadius: 16 }}
                    className="max-h-full max-w-full cursor-grab touch-pan-y object-contain shadow-2xl select-none active:cursor-grabbing"
                  />
                ) : null}
              </AnimatePresence>

              {count > 1 ? (
                <>
                  <NavButton side="left" onClick={() => go(-1)} />
                  <NavButton side="right" onClick={() => go(1)} />
                </>
              ) : null}
            </div>

            <div className="flex flex-col items-center gap-3 p-4 sm:p-5">
              {image?.caption ? (
                <Dialog.Description
                  data-lightbox-content
                  className="cursor-auto text-center text-body-2-regular text-white/70"
                >
                  {image.caption}
                </Dialog.Description>
              ) : null}
              <div className="flex max-w-full gap-2 overflow-x-auto p-1">
                {images.map((entry, index) => (
                  <button
                    key={entry.src}
                    type="button"
                    aria-label={`Show photo ${index + 1}`}
                    aria-current={index === current || undefined}
                    onClick={() => setCurrent(index)}
                    className={cn(
                      "size-12 shrink-0 cursor-pointer overflow-hidden rounded-lg opacity-50 ring-white transition-[opacity,box-shadow] hover:opacity-80",
                      index === current && "opacity-100 ring-2",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={entry.src} alt="" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </MotionConfig>
  );
}

function NavButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous photo" : "Next photo"}
      className={cn(
        "absolute top-1/2 hidden size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/10 backdrop-blur hover:bg-white/20 sm:grid",
        side === "left" ? "left-5" : "right-5",
      )}
    >
      <svg
        viewBox="0 0 16 16"
        aria-hidden
        className={cn("size-4", side === "right" && "rotate-180")}
      >
        <path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </button>
  );
}
