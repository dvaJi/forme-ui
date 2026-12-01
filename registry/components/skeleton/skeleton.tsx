import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";

/**
 * A placeholder in the shape of the content that is coming.
 *
 * A shimmer rather than a pulse: a pulse fades the whole block in and out and
 * reads as blinking, while a band travelling one way reads as "loading, in that
 * direction". It is hidden from assistive technology — the region that is loading
 * should carry `aria-busy`, which says the same thing once instead of per block.
 */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      data-slot="skeleton"
      className={cn(
        "animate-shimmer rounded-lg bg-[linear-gradient(90deg,var(--skeleton)_0%,var(--skeleton-highlight)_50%,var(--skeleton)_100%)] bg-[length:200%_100%]",
        className,
      )}
      {...props}
    />
  );
}
