import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "marquee",
  title: "Marquee",
  description:
    "A seamless, endlessly scrolling row for logos, photos or testimonials. It pauses on hover and focus, screen readers hear the content once, and reduced motion turns it into a row you scroll by hand. Pure CSS.",
  category: "motion",
  tier: "free",
  keywords: ["marquee", "infinite scroll", "logo cloud", "ticker", "carousel", "testimonials"],
  entry: "./marquee.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { Marquee } from "@/components/forme/marquee/marquee";

<Marquee label="Customers" fade>
  {logos.map((logo) => (
    <img key={logo.name} src={logo.src} alt={logo.name} className="h-6" />
  ))}
</Marquee>`,
  guidance: {
    use: [
      "Logo walls, testimonial strips and feature tickers on marketing pages.",
      "Content where the reader takes in a sample, not every item.",
    ],
    avoid: [
      "Anything someone has to read or click to get their work done — a moving target is hard to hit.",
      "Product UI. Motion for its own sake belongs to the marketing canvas.",
    ],
    accessibility: [
      "The content renders twice for the loop, and the second copy is `aria-hidden`, so a screen reader reads the list once.",
      "It pauses on hover and while anything inside it has keyboard focus.",
      "The row is a labelled region, named by `label`.",
    ],
    motion: [
      "A CSS animation slides the track by exactly one copy, so the loop has no seam and costs no JavaScript.",
      "Reduced motion stops it and turns it into a normal row you scroll by hand.",
    ],
  },
} satisfies FormeMetadata;
