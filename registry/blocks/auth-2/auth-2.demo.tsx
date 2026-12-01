import { Auth2 } from "./auth-2";

const testimonials = [
  {
    quote:
      "We turned a rough dashboard sketch into a shipped portal in one focused week. The structure was ready; we tuned the copy and made it ours.",
    name: "Mira Chen",
    role: "Founder at Atlasforge",
  },
  {
    quote:
      "The auth and settings patterns gave our team a shared language fast. We stopped debating screens and got back to the workflow.",
    name: "Jonah Price",
    role: "Product lead at Nimblestack",
  },
  {
    quote:
      "Three uneven account screens became one calm flow. Every state was ready for review before the first design crit.",
    name: "Lena Romero",
    role: "Design lead at Northstar Labs",
  },
];

export function Auth2Demo() {
  return <Auth2 testimonials={testimonials} className="min-h-[44rem]" />;
}
