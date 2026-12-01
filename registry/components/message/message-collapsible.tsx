"use client";

import { ChevronDown } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface MessageCollapsibleProps extends ComponentProps<"div"> {
  /** How many lines show while collapsed. */
  lines?: number;
  defaultOpen?: boolean;
  moreLabel?: ReactNode;
  lessLabel?: ReactNode;
}

/**
 * A long message, folded to a few lines with a "Show more".
 *
 * It measures rather than assumes: the toggle appears only when the text is
 * actually longer than the fold, so a short message never carries a button
 * that does nothing. The fold animates its height both ways, and keeps up with
 * a message that is still streaming in.
 */
export function MessageCollapsible({
  lines = 4,
  defaultOpen = false,
  moreLabel = "Show more",
  lessLabel = "Show less",
  className,
  children,
  ...props
}: MessageCollapsibleProps) {
  const id = useId();
  const inner = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const [height, setHeight] = useState<number | null>(null);
  // Assumed long until measured, so the server render is already folded and
  // a long message never flashes open on load.
  const [long, setLong] = useState(true);

  useLayoutEffect(() => {
    const node = inner.current;
    if (!node) return;
    const measure = () => {
      const line = Number.parseFloat(getComputedStyle(node).lineHeight) || 24;
      setHeight(node.offsetHeight);
      setLong(node.offsetHeight > line * lines + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [lines]);

  const folded = long && !open;

  return (
    <div data-slot="message-collapsible" className={className} {...props}>
      <div
        id={id}
        style={{ maxHeight: folded ? `${lines}lh` : (height ?? undefined) }}
        className={cn(
          "overflow-hidden transition-[max-height] duration-enter ease-standard",
          // Alpha only: the text fades into the fold rather than being cut.
          folded && "[mask-image:linear-gradient(to_bottom,#000_55%,transparent)]",
        )}
      >
        <div ref={inner}>{children}</div>
      </div>
      {long ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="mt-1.5 -ms-2 inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-caption-1-medium text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          {open ? lessLabel : moreLabel}
          <ChevronDown
            aria-hidden
            className={cn(
              "size-3.5 transition-transform duration-standard ease-standard",
              open && "rotate-180",
            )}
          />
        </button>
      ) : null}
    </div>
  );
}
