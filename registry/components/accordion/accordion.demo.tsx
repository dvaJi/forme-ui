import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion";

const faq = [
  {
    question: "Is Forme a dependency?",
    answer:
      "No. Every component is copied into your project as source. There is no Forme package at runtime, so there is nothing to upgrade and nothing to break.",
  },
  {
    question: "Can I use it with an existing shadcn project?",
    answer:
      "Yes. The theme keeps the shadcn token names, and items install through the shadcn CLI from the Forme registry.",
  },
  {
    question: "What does Pro add?",
    answer:
      "Blocks and templates — dashboards, AI interfaces, auth and billing flows — built from the same free components.",
  },
];

export function AccordionDemo() {
  return (
    <Accordion className="max-w-lg" defaultValue={[faq[0]?.question]}>
      {faq.map((item) => (
        <AccordionItem key={item.question} value={item.question}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
