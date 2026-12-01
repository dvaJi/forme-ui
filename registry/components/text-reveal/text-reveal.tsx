"use client";

import { MotionConfig, motion } from "motion/react";
import type { ElementType } from "react";

import { cn } from "../../lib/cn";
import { ease } from "../../lib/motion";

export type TextRevealVariant = "blur" | "rise" | "fade";

export interface TextRevealProps {
  /** Plain text. It is split into words, so markup inside would be lost. */
  children: string;
  /** The element to render: `h1`, `h2`, `p`. */
  as?: ElementType;
  variant?: TextRevealVariant;
  /** Seconds between words. */
  stagger?: number;
  /** Seconds before the first word. */
  delay?: number;
  className?: string;
}

const hidden = {
  blur: { opacity: 0, filter: "blur(8px)", y: 4 },
  rise: { opacity: 0, y: "0.6em" },
  fade: { opacity: 0 },
} as const;

const shown = { opacity: 1, filter: "blur(0px)", y: 0 };

/**
 * A heading that arrives a word at a time the first time it scrolls into view.
 *
 * For the one headline on a page that deserves an entrance, not for body copy:
 * text that animates on every scroll is text people wait for. It plays once,
 * the full sentence is in the accessibility tree from the first frame — the
 * animated words are hidden from assistive technology — and with reduced motion
 * the words are simply there.
 */
export function TextReveal({
  children,
  as: Tag = "p",
  variant = "blur",
  stagger = 0.06,
  delay = 0,
  className,
}: TextRevealProps) {
  const words = children.split(/\s+/).filter(Boolean);

  return (
    <MotionConfig reducedMotion="user">
      <Tag data-slot="text-reveal" className={cn(className)}>
        <span className="sr-only">{children}</span>
        <motion.span
          aria-hidden
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.6 }}
          transition={{ staggerChildren: stagger, delayChildren: delay }}
          className="inline"
        >
          {words.map((word, index) => (
            <span
              key={index}
              className={
                variant === "rise"
                  ? "inline-block overflow-hidden pb-[0.08em] align-bottom"
                  : "inline"
              }
            >
              <motion.span
                variants={{ hidden: hidden[variant], shown }}
                transition={{ duration: 0.5, ease: ease.entrance }}
                className="inline-block"
              >
                {word}
              </motion.span>
              {index < words.length - 1 ? " " : null}
            </span>
          ))}
        </motion.span>
      </Tag>
    </MotionConfig>
  );
}
