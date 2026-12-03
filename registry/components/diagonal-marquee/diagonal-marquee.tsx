import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface DiagonalMarqueeItem {
  src: string;
  /** Describes the image. Read once, in a list, by assistive technology. */
  alt: string;
}

export interface DiagonalMarqueeProps extends Omit<ComponentProps<"div">, "children"> {
  items: readonly DiagonalMarqueeItem[];
  /** Accessible name for the region. */
  label: string;
  /** Tilt of the wall in degrees. Negative rises to the right. */
  angle?: number;
  rows?: number;
  /** Seconds for one loop of the first row. The others vary around it so the wall never moves in step. */
  duration?: number;
  /** Rows alternate direction. Off, every row travels the same way. */
  alternate?: boolean;
  /** Fades the top and bottom edges into whatever is behind. */
  fade?: boolean;
  /** Content laid over the centre of the wall, such as a hero headline. */
  children?: ReactNode;
}

// Each copy needs to be wider than the tilted wall, or a gap opens at the seam.
// Twelve tiles cover a wall of 160% on any screen up to about 2000px.
const MIN_TILES = 12;
// Deterministic speed offsets, so rows drift apart without random hydration drift.
const PACE = [1, 1.18, 0.9, 1.1, 0.96];

/**
 * A tilted wall of images in rows that scroll forever, alternating direction:
 * a portfolio, a showcase, the backdrop to a hero.
 *
 * Each row is the Marquee technique — two copies of the track sliding by exactly
 * one copy — on a wall rotated and oversized so its ends never show. Rows start
 * at different images so neighbours never line up. The wall is decoration to
 * assistive technology, which reads the images once as a list instead. It pauses
 * on hover, and stands still under reduced motion. A server component: the motion
 * is CSS, so it costs no JavaScript.
 */
export function DiagonalMarquee({
  items,
  label,
  angle = -12,
  rows = 5,
  duration = 60,
  alternate = true,
  fade = true,
  className,
  children,
  ...props
}: DiagonalMarqueeProps) {
  const repeats = items.length ? Math.ceil(MIN_TILES / items.length) : 0;
  const track = Array.from({ length: repeats }, () => items).flat();
  const rowCount = Math.max(1, Math.floor(rows));

  return (
    <div
      role="region"
      aria-label={label}
      data-slot="diagonal-marquee"
      className={cn("@container relative h-[26rem] overflow-hidden", className)}
      {...props}
    >
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0",
          fade &&
            "[mask-image:linear-gradient(to_bottom,transparent,#000_22%,#000_78%,transparent)]",
        )}
      >
        <div
          className="group/wall absolute top-1/2 left-1/2 flex w-[160%] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 @3xl:gap-4"
          style={{ rotate: `${angle}deg` }}
        >
          {Array.from({ length: rowCount }, (_, row) => {
            // Start each row a little further along the list than the one above.
            const shift = track.length ? (row * 3) % track.length : 0;
            const tiles = [...track.slice(shift), ...track.slice(0, shift)];
            return (
              <div key={row} className="flex">
                {[0, 1].map((copy) => (
                  <div
                    key={copy}
                    className={cn(
                      "flex shrink-0 gap-3 pe-3 @3xl:gap-4 @3xl:pe-4",
                      "animate-[marquee_var(--row-duration)_linear_infinite] group-hover/wall:[animation-play-state:paused] motion-reduce:animate-none",
                      alternate && row % 2 === 1 && "[animation-direction:reverse]",
                    )}
                    style={{
                      ["--row-duration" as string]: `${duration * PACE[row % PACE.length]!}s`,
                    }}
                  >
                    {tiles.map((item, position) => (
                      <div
                        // oxlint-disable-next-line react/no-array-index-key
                        key={position}
                        className="aspect-[4/3] w-40 shrink-0 overflow-hidden rounded-xl bg-muted @3xl:w-60"
                      >
                        <img
                          src={item.src}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          className="size-full object-cover select-none"
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <ul className="sr-only">
        {items.map((item, position) => (
          // oxlint-disable-next-line react/no-array-index-key
          <li key={position}>{item.alt}</li>
        ))}
      </ul>

      {children != null ? (
        // The overlay lets the pointer through to the wall, except on its own content.
        <div className="pointer-events-none relative flex h-full items-center justify-center p-6 [&>*]:pointer-events-auto">
          {children}
        </div>
      ) : null}
    </div>
  );
}
