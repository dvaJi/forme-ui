"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { MotionValue } from "motion/react";
import { useRef } from "react";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface DockItem {
  label: string;
  icon: ReactNode;
  href?: string;
  onClick?: () => void;
  /** Draws the dot under the icon: the app that is open. */
  active?: boolean;
}

export interface DockProps {
  items: readonly DockItem[];
  /** Accessible name for the navigation. */
  label: string;
  /** Resting and magnified icon size in pixels. */
  size?: number;
  magnified?: number;
  className?: string;
}

/**
 * A row of icons that swell under the pointer, the way a macOS dock does.
 *
 * Each icon measures its distance from the pointer and maps it to a size
 * through a spring, so the neighbours of the hovered icon grow too and the row
 * moves like one surface. The pointer position is a motion value, not React
 * state: hovering re-renders nothing. Keyboard focus lifts an icon and shows
 * its label, and reduced motion keeps every icon at rest size.
 */
export function Dock({ items, label, size = 44, magnified = 72, className }: DockProps) {
  const pointer = useMotionValue(Number.POSITIVE_INFINITY);

  return (
    <nav aria-label={label} className={cn("flex justify-center", className)}>
      <ul
        onPointerMove={(event) => event.pointerType === "mouse" && pointer.set(event.clientX)}
        onPointerLeave={() => pointer.set(Number.POSITIVE_INFINITY)}
        className="flex items-end gap-2.5 rounded-[1.75rem] border border-border bg-card/80 px-3 pt-3 pb-2.5 shadow-xl backdrop-blur-xl"
        style={{ height: size + 26 }}
      >
        {items.map((item) => (
          <DockIcon
            key={item.label}
            item={item}
            pointer={pointer}
            size={size}
            magnified={magnified}
          />
        ))}
      </ul>
    </nav>
  );
}

function DockIcon({
  item,
  pointer,
  size,
  magnified,
}: {
  item: DockItem;
  pointer: MotionValue<number>;
  size: number;
  magnified: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const distance = useTransform(pointer, (x) => {
    const box = ref.current?.getBoundingClientRect();
    return box ? x - box.left - box.width / 2 : Number.POSITIVE_INFINITY;
  });
  const target = useTransform(distance, [-size * 3, 0, size * 3], [size, magnified, size], {
    clamp: true,
  });
  // Deliberately not a library preset: the width follows the pointer every
  // frame, so the spring is nearly massless and only smooths the jitter.
  const width = useSpring(target, { mass: 0.1, stiffness: 180, damping: 14 });

  const className =
    "peer relative grid aspect-square cursor-pointer place-items-center rounded-2xl border border-border bg-card lit edge text-foreground outline-none transition-[translate] duration-fast focus-visible:-translate-y-2 focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-[45%]";

  const content = (
    <>
      {item.icon}
      <span className="sr-only">{item.label}</span>
    </>
  );

  return (
    <li className="group/dock relative flex flex-col items-center">
      <span
        aria-hidden
        className="pointer-events-none absolute -top-9 rounded-md floating px-2 py-1 text-caption-1-medium whitespace-nowrap text-popover-foreground opacity-0 transition-[opacity,translate] duration-fast group-hover/dock:-translate-y-1 group-hover/dock:opacity-100 group-has-[:focus-visible]/dock:-translate-y-1 group-has-[:focus-visible]/dock:opacity-100"
      >
        {item.label}
      </span>
      {item.href ? (
        <motion.a
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          style={{ width: reduce ? size : width }}
          className={className}
        >
          {content}
        </motion.a>
      ) : (
        <motion.button
          ref={ref as React.Ref<HTMLButtonElement>}
          type="button"
          onClick={item.onClick}
          aria-pressed={item.active}
          style={{ width: reduce ? size : width }}
          className={className}
        >
          {content}
        </motion.button>
      )}
      <span
        aria-hidden
        className={cn("mt-1 size-1 rounded-full bg-foreground/70", !item.active && "invisible")}
      />
    </li>
  );
}
