"use client";

import { ImageOff } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { Alert } from "../../components/alert/alert";
import { Button } from "../../components/button/button";
import { EmptyState } from "../../components/empty-state/empty-state";
import { Skeleton } from "../../components/skeleton/skeleton";
import { cn } from "../../lib/cn";

export interface MasonryItem {
  id: string;
  src: string;
  alt: string;
  /** The image's intrinsic size. Only the ratio matters: it reserves the tile before the image loads. */
  width: number;
  height: number;
  title: string;
  /** One short secondary line: a category, an author, a date. */
  meta?: string;
  /** Makes the tile a link. */
  href?: string;
}

export interface InfiniteMasonryProps {
  title: string;
  description?: string;
  items: readonly MasonryItem[];
  /** Whether another page exists. When false, the feed ends and says so. */
  hasMore: boolean;
  loading?: boolean;
  /** A message for the last failed load. While set, loading pauses until a retry. */
  error?: string | null;
  /** Called when the shortest column nears the viewport. Append the next page to `items`. */
  onLoadMore: () => void;
  /** Defaults to `onLoadMore`. */
  onRetry?: () => void;
  minColumnWidth?: number;
  maxColumns?: number;
  className?: string;
}

// Must match the classes below: gap-3 between columns, and pt-2 plus a 20px
// line for the caption.
const GAP_X = 12;
const CAPTION = 28;
// The caption as a share of a typical column, so placement depends on the
// items alone and does not reshuffle while the window is being resized.
const CAPTION_RATIO = 0.12;
const SKELETON_RATIOS = ["4 / 5", "1 / 1", "3 / 4", "4 / 3"];

/**
 * An endless photo feed in balanced columns.
 *
 * Each item carries its image's size, so every tile's height is known before
 * anything loads: tiles are placed greedily into the shortest column, nothing
 * shifts as images arrive, and appending a page never moves a tile already on
 * screen. The next page is requested when the bottom of the shortest column
 * comes within a screen of view — that is where the gap would open first.
 * Offscreen tiles skip rendering through `content-visibility`, which does most
 * of what a virtualiser does with none of its machinery.
 *
 * It is an ARIA feed: articles announce their position, the feed is busy while
 * loading, and Page Down / Page Up move between items in reading order rather
 * than column order.
 */
export function InfiniteMasonry({
  title,
  description,
  items,
  hasMore,
  loading = false,
  error = null,
  onLoadMore,
  onRetry,
  minColumnWidth = 220,
  maxColumns = 4,
  className,
}: InfiniteMasonryProps) {
  const id = useId();
  const feed = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null);
  // Only tiles that arrive after the first render animate in.
  const [initialCount] = useState(items.length);
  const loadMore = useRef(onLoadMore);

  useEffect(() => {
    loadMore.current = onLoadMore;
  });

  const empty = items.length === 0 && !hasMore && !loading && !error;

  useLayoutEffect(() => {
    const element = feed.current;
    if (!element) return;
    setWidth(element.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(element);
    return () => observer.disconnect();
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- the feed remounts after an empty state
  }, [empty]);

  const columns = width
    ? Math.min(maxColumns, Math.max(1, Math.floor((width + GAP_X) / (minColumnWidth + GAP_X))))
    : Math.min(maxColumns, 2);
  const columnWidth = width ? (width - GAP_X * (columns - 1)) / columns : minColumnWidth;

  const lanes = useMemo(() => {
    const result = Array.from({ length: columns }, () => ({
      height: 0,
      entries: [] as { item: MasonryItem; index: number }[],
    }));
    items.forEach((item, index) => {
      const lane = result.reduce((low, next) => (next.height < low.height ? next : low));
      lane.entries.push({ item, index });
      lane.height += item.height / item.width + CAPTION_RATIO;
    });
    return result;
  }, [items, columns]);

  const shortest = lanes.indexOf(
    lanes.reduce((low, next) => (next.height < low.height ? next : low)),
  );

  // Re-created after every page, so a sentinel still in view asks again and the
  // feed keeps filling until the viewport is covered.
  useEffect(() => {
    if (!sentinel || loading || error || !hasMore) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) loadMore.current();
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- items.length is the re-arm
  }, [sentinel, loading, error, hasMore, items.length]);

  return (
    <section
      aria-labelledby={`${id}-title`}
      data-slot="infinite-masonry"
      className={cn("flex w-full flex-col gap-5", className)}
    >
      <header className="flex items-end justify-between gap-4">
        <div className="grid min-w-0 gap-1">
          <h2 id={`${id}-title`} className="text-title-2-semibold text-foreground">
            {title}
          </h2>
          {description ? (
            <p className="text-body-2-regular text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {items.length > 0 ? (
          <p className="shrink-0 text-caption-1-medium text-muted-foreground tnum">
            {items.length} {hasMore ? "loaded" : "items"}
          </p>
        ) : null}
      </header>

      {empty ? (
        <EmptyState
          icon={<ImageOff />}
          title="Nothing here yet"
          description="New items will appear here as soon as there are some."
        />
      ) : (
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the feed pattern's keys live on the feed
        <div
          ref={feed}
          role="feed"
          aria-busy={loading}
          aria-labelledby={`${id}-title`}
          onKeyDown={onFeedKeyDown}
          className="flex items-start gap-3"
        >
          {lanes.map((lane, laneIndex) => (
            <div key={laneIndex} className="relative flex min-w-0 flex-1 flex-col gap-5">
              {lane.entries.map(({ item, index }) => (
                <Tile
                  key={item.id}
                  item={item}
                  index={index}
                  setSize={hasMore ? -1 : items.length}
                  titleId={`${id}-${index}`}
                  height={(columnWidth * item.height) / item.width + CAPTION}
                  delay={index >= initialCount ? (index % 6) * 40 : null}
                />
              ))}
              {loading
                ? Array.from({ length: items.length ? 1 : 2 }, (_, slot) => (
                    <div key={`skeleton-${slot}`} aria-hidden className="flex flex-col gap-2">
                      <Skeleton
                        className="rounded-xl"
                        style={{
                          aspectRatio: SKELETON_RATIOS[(laneIndex + slot) % SKELETON_RATIOS.length],
                        }}
                      />
                      <Skeleton className="h-3 w-2/3 rounded-sm" />
                    </div>
                  ))
                : null}
              {/* A screen tall and pinned to the column's end, so it comes into
                  view one screen before the column runs out — in a scrolling
                  panel or the page alike. */}
              {laneIndex === shortest && hasMore ? (
                <div
                  ref={setSentinel}
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-screen"
                />
              ) : null}
            </div>
          ))}
        </div>
      )}

      {error ? (
        <Alert
          variant="destructive"
          title="Couldn’t load more"
          action={
            <Button variant="secondary" size="small" onClick={onRetry ?? onLoadMore}>
              Try again
            </Button>
          }
        >
          {error}
        </Alert>
      ) : null}

      {!hasMore && items.length > 0 ? (
        <p className="text-center text-caption-1-regular text-muted-foreground">
          That’s everything.
        </p>
      ) : null}

      <p aria-live="polite" className="sr-only">
        {loading ? "Loading more" : ""}
      </p>
    </section>
  );
}

/** Page Down / Page Up move focus between articles in reading order, as the ARIA feed pattern asks. */
function onFeedKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== "PageDown" && event.key !== "PageUp") return;
  const current = (event.target as HTMLElement).closest<HTMLElement>("[data-feed-index]");
  if (!current) return;
  const next = Number(current.dataset.feedIndex) + (event.key === "PageDown" ? 1 : -1);
  const target = event.currentTarget.querySelector<HTMLElement>(`[data-feed-index="${next}"]`);
  if (!target) return;
  event.preventDefault();
  target.focus();
}

interface TileProps {
  item: MasonryItem;
  index: number;
  setSize: number;
  titleId: string;
  /** The tile's rendered height, so an offscreen tile holds exactly its space. */
  height: number;
  /** Entrance delay in ms, or null for no entrance. */
  delay: number | null;
}

function Tile({ item, index, setSize, titleId, height, delay }: TileProps) {
  const Body = item.href ? "a" : "div";

  return (
    <article
      data-feed-index={index}
      aria-posinset={index + 1}
      aria-setsize={setSize}
      aria-labelledby={titleId}
      // The feed pattern moves focus to articles; a linked tile keeps one tab stop.
      tabIndex={item.href ? -1 : 0}
      className={cn("group/tile rounded-xl", delay !== null && "animate-enter")}
      style={{
        contentVisibility: "auto",
        containIntrinsicSize: `auto ${Math.round(height)}px`,
        animationDelay: delay ? `${delay}ms` : undefined,
      }}
    >
      <Body href={item.href} className="block rounded-xl">
        <div
          className="overflow-hidden rounded-xl bg-muted"
          style={{ aspectRatio: `${item.width} / ${item.height}` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.src}
            alt={item.alt}
            width={item.width}
            height={item.height}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-[scale] duration-enter ease-standard group-hover/tile:scale-[1.03]"
          />
        </div>
        <div className="flex items-baseline justify-between gap-3 px-0.5 pt-2">
          <h3 id={titleId} className="truncate text-body-medium text-foreground">
            {item.title}
          </h3>
          {item.meta ? (
            <p className="shrink-0 text-caption-1-regular text-muted-foreground">{item.meta}</p>
          ) : null}
        </div>
      </Body>
    </article>
  );
}
