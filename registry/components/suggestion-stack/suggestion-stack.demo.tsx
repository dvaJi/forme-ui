import { Bot, ShieldCheck } from "lucide-react";

import { SuggestionStack } from "./suggestion-stack";

export function SuggestionStackDemo() {
  return (
    <SuggestionStack
      title="Suggestions for #5347"
      suggestions={[
        {
          id: "round",
          title: "Round prorated totals to the cent",
          description: "invoiceTotal returns fractions of a cent on 31-day cycles.",
          author: { name: "Review agent", icon: <Bot /> },
          meta: "+3 −1",
          checks: { passed: 12 },
        },
        {
          id: "guard",
          title: "Guard against a zero-day cycle",
          description: "A plan with cycleDays 0 divides by zero.",
          author: { name: "Review agent", icon: <Bot /> },
          meta: "+4",
          checks: { passed: 11, failed: 1 },
        },
        {
          id: "secret",
          title: "Move the Stripe key out of the test",
          description: "A live-looking key is committed in invoices.test.ts.",
          author: { name: "Security bot", icon: <ShieldCheck /> },
          meta: "+1 −1",
          checks: { passed: 12 },
        },
        {
          id: "name",
          title: "Rename share to remainingShare",
          author: { name: "Review agent", icon: <Bot /> },
          meta: "+2 −2",
        },
      ]}
    />
  );
}
