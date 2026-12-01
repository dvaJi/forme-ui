"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";
import { duration, ease, spring } from "../../lib/motion";

export interface DynamicIslandProps {
  /**
   * Identifies what is showing. Change it and the island morphs to fit the new
   * content — the key is what tells it the content is new, not just updated.
   */
  view: string;
  children: ReactNode;
  /** A short description of the current view, announced politely. */
  announce?: string;
  className?: string;
}

/**
 * A black pill that morphs to fit whatever it is showing: a timer, a call, the
 * song that is playing, a notification.
 *
 * The container animates its own size with a layout spring, and the content
 * swaps through a short blur crossfade in `popLayout` mode, so the old content
 * leaves without holding the box open while the new content measures it. The
 * radius is set inline because a layout animation can only counter-scale a
 * radius it can read from style — without it the corners stretch mid-morph.
 */
export function DynamicIsland({ view, children, announce, className }: DynamicIslandProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex justify-center">
        <motion.div
          layout
          data-slot="dynamic-island"
          transition={spring.snappy}
          style={{ borderRadius: 32 }}
          className={cn(
            "overflow-hidden bg-black text-white shadow-[0_10px_40px_-10px_oklch(0%_0_0/0.6)] ring-1 ring-white/10",
            className,
          )}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={view}
              initial={{ opacity: 0, scale: 0.92, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.92, filter: "blur(6px)" }}
              transition={{ duration: duration.standard, ease: ease.entrance }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
      <p role="status" className="sr-only">
        {announce}
      </p>
    </MotionConfig>
  );
}
