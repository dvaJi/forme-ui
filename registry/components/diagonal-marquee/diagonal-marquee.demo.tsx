import { DiagonalMarquee } from "./diagonal-marquee";

const photos = [
  { src: "/images/coast.webp", alt: "Cliffs above a turquoise cove" },
  { src: "/images/dunes.webp", alt: "Wind-carved dunes at dusk" },
  { src: "/images/forest.webp", alt: "Sunlight through a pine forest" },
  { src: "/images/lake.webp", alt: "A still alpine lake" },
  { src: "/images/meadow.webp", alt: "Wildflowers at sunset" },
  { src: "/images/aurora.webp", alt: "Aurora over a mountain ridge" },
  { src: "/images/glacier.webp", alt: "Blue ice on a glacier face" },
  { src: "/images/city.webp", alt: "A city skyline at night" },
];

export function DiagonalMarqueeDemo() {
  return (
    <DiagonalMarquee
      label="Photographs from the 2026 field season"
      items={photos}
      className="w-full rounded-3xl border border-border bg-background"
    >
      <div className="flex max-w-xs flex-col items-center gap-1 rounded-xl floating bg-popover px-5 py-4 text-center text-popover-foreground">
        <p className="text-title-2-semibold">Field season 2026</p>
        <p className="text-body-regular text-muted-foreground">
          412 photographs from eleven countries.
        </p>
      </div>
    </DiagonalMarquee>
  );
}
