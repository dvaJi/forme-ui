"use client";

import { useCallback, useRef, useState } from "react";

import { InfiniteMasonry, type MasonryItem } from "./infinite-masonry";

const photos = [
  {
    src: "/images/architecture.webp",
    width: 896,
    height: 1200,
    title: "Concrete light",
    meta: "Architecture",
    alt: "A concrete facade catching the morning sun",
  },
  {
    src: "/images/aurora.webp",
    width: 1376,
    height: 768,
    title: "Northern ridge",
    meta: "Night",
    alt: "Aurora over a mountain ridge",
  },
  {
    src: "/images/coast.webp",
    width: 1200,
    height: 896,
    title: "Blue hour",
    meta: "Coast",
    alt: "A rocky coastline at dusk",
  },
  {
    src: "/images/dunes.webp",
    width: 896,
    height: 1200,
    title: "Last light",
    meta: "Desert",
    alt: "Sand dunes at golden hour",
  },
  {
    src: "/images/cover.webp",
    width: 1024,
    height: 1024,
    title: "Still life",
    meta: "Studio",
    alt: "A square studio composition",
  },
  {
    src: "/images/forest.webp",
    width: 896,
    height: 1200,
    title: "Violet fog",
    meta: "Forest",
    alt: "Pines fading into violet fog",
  },
  {
    src: "/images/glacier.webp",
    width: 1376,
    height: 768,
    title: "Ice field",
    meta: "Glacier",
    alt: "A glacier under a pale sky",
  },
  {
    src: "/images/lake.webp",
    width: 1200,
    height: 896,
    title: "Mirror",
    meta: "Lake",
    alt: "Mountains reflected in a still lake",
  },
  {
    src: "/images/city.webp",
    width: 1200,
    height: 896,
    title: "Grid at night",
    meta: "City",
    alt: "City lights seen from above",
  },
  {
    src: "/images/meadow.webp",
    width: 1200,
    height: 896,
    title: "June",
    meta: "Meadow",
    alt: "Wildflowers at sunset",
  },
  {
    src: "/images/cover2.webp",
    width: 900,
    height: 900,
    title: "Second study",
    meta: "Studio",
    alt: "A second square studio composition",
  },
];

const PAGE = 12;
const LAST_PAGE = 5;

function page(number: number): MasonryItem[] {
  return Array.from({ length: PAGE }, (_, offset) => {
    const index = number * PAGE + offset;
    const photo = photos[(index * 7) % photos.length]!;
    return { ...photo, id: `photo-${index}` };
  });
}

/**
 * A stand-in for a paged API: 700ms per page, five pages, and the third page
 * fails once so the retry path is visible. Yours would be a fetch with a cursor.
 */
export function InfiniteMasonryDemo() {
  const [items, setItems] = useState(() => page(0));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const failed = useRef(false);
  const next = items.length / PAGE;
  const hasMore = next < LAST_PAGE;

  const loadMore = useCallback(() => {
    if (loading || !hasMore) return;
    setLoading(true);
    setError(null);
    setTimeout(() => {
      if (next === 2 && !failed.current) {
        failed.current = true;
        setError("The server took too long to answer.");
      } else {
        setItems((current) => [...current, ...page(current.length / PAGE)]);
      }
      setLoading(false);
    }, 700);
  }, [loading, hasMore, next]);

  return (
    <div className="h-[44rem] w-full overflow-y-auto overscroll-contain rounded-xl border border-border bg-background p-4 sm:p-6">
      <InfiniteMasonry
        title="Field notes"
        description="Photographs from the road, newest first."
        items={items}
        hasMore={hasMore}
        loading={loading}
        error={error}
        onLoadMore={loadMore}
      />
    </div>
  );
}
