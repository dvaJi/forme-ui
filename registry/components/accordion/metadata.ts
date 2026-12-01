import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "accordion",
  title: "Accordion",
  description:
    "Collapsible sections on the Base UI primitive, with headings a screen reader can list, arrow-key navigation between triggers and a height that animates to the measured content.",
  category: "layout",
  tier: "free",
  keywords: ["accordion", "collapsible", "faq", "disclosure", "expand", "shadcn accordion"],
  entry: "./accordion.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/forme/accordion/accordion";

<Accordion>
  <AccordionItem value="refunds">
    <AccordionTrigger>Can I get a refund?</AccordionTrigger>
    <AccordionContent>Within 14 days, no questions asked.</AccordionContent>
  </AccordionItem>
</Accordion>`,
  guidance: {
    use: [
      "Lists of questions or sections where a reader wants one or two, like an FAQ or optional settings.",
    ],
    avoid: [
      "Content most people need to read — hiding it behind a click only adds work.",
      "Switching between peers of equal weight; that is `Tabs`.",
    ],
    accessibility: [
      "Each header is an `<h3>` holding its button, so a screen reader's heading list doubles as a table of contents.",
    ],
    motion: [
      "Panels open to the height Base UI measures, and the chevron turns rather than swapping icons.",
    ],
  },
} satisfies FormeMetadata;
