import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";

export function Hero({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      data-slot="hero"
      className={cn(
        "mx-auto flex w-full max-w-5xl flex-col items-center gap-6 px-4 py-16 text-center sm:py-24",
        // The parts enter in reading order, 40ms apart, by position rather than
        // by name, so it holds for whichever parts the caller composed.
        "*:animate-enter [&>*:nth-child(2)]:[animation-delay:40ms] [&>*:nth-child(3)]:[animation-delay:80ms] [&>*:nth-child(4)]:[animation-delay:120ms] [&>*:nth-child(n+5)]:[animation-delay:160ms]",
        className,
      )}
      {...props}
    />
  );
}

export function HeroEyebrow({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="hero-eyebrow"
      className={cn(
        // Size, weight and line-height come from the caption tier as one step. The
        // tracking is the one deliberate override: an all-caps label at 11px needs
        // to open up, and this is the same tracking the site's own eyebrow uses,
        // so a hero eyebrow and a section eyebrow read as one family.
        "text-caption-2-semibold uppercase tracking-[0.14em] text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function HeroTitle({ className, ...props }: ComponentProps<"h1">) {
  return (
    // The headline is the caller's own text, passed in as children.
    // oxlint-disable-next-line jsx-a11y/heading-has-content
    <h1
      data-slot="hero-title"
      className={cn(
        "max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl",
        className,
      )}
      {...props}
    />
  );
}

export function HeroDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="hero-description"
      className={cn(
        "max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg",
        className,
      )}
      {...props}
    />
  );
}

export function HeroActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="hero-actions"
      className={cn(
        "mt-2 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row",
        className,
      )}
      {...props}
    />
  );
}

export function HeroVisual({ className, ...props }: ComponentProps<"div">) {
  // The frame, not the artwork: put whatever is really shipping inside it. A
  // hero without a picture is a paragraph, and a fake dashboard is worse.
  return (
    <div
      data-slot="hero-visual"
      className={cn(
        "mt-6 w-full max-w-3xl overflow-hidden rounded-xl border border-border bg-card text-left shadow-md",
        className,
      )}
      {...props}
    />
  );
}
