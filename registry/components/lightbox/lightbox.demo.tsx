import { Lightbox } from "./lightbox";

const photos = [
  {
    src: "/images/coast.webp",
    alt: "A rocky coastline at dusk",
    caption: "Cap de Creus, blue hour",
  },
  {
    src: "/images/dunes.webp",
    alt: "Sand dunes at golden hour",
    caption: "Erg Chebbi, last light",
  },
  {
    src: "/images/forest.webp",
    alt: "Pines fading into violet fog",
    caption: "Black Forest, 6 a.m.",
  },
  {
    src: "/images/lake.webp",
    alt: "Mountains reflected in a still lake",
    caption: "String Lake, Wyoming",
  },
  { src: "/images/meadow.webp", alt: "Wildflowers at sunset", caption: "Val d'Orcia in June" },
  { src: "/images/aurora.webp", alt: "Aurora over a mountain ridge", caption: "Senja, Norway" },
];

export function LightboxDemo() {
  return (
    <Lightbox
      label="Travel photographs"
      images={photos}
      className="w-full sm:auto-rows-[10rem]"
      thumbClassName={(index) => (index === 0 ? "sm:col-span-2 sm:row-span-2" : undefined)}
    />
  );
}
