import { FileText } from "lucide-react";

import { TooltipProvider } from "../tooltip/tooltip";
import { Citation, Citations } from "./citations";
import type { CitationSource } from "./citations";

const sources: CitationSource[] = [
  {
    title: "Prorations for subscription changes",
    url: "https://docs.stripe.com/billing/subscriptions/prorations",
  },
  { title: "Proration explained", url: "https://www.paddle.com/help/manage/proration" },
  { title: "billing/plans.ts", domain: "Your repository", icon: <FileText /> },
];

export function CitationsDemo() {
  return (
    <TooltipProvider>
      <div className="flex w-full max-w-xl flex-col gap-3 text-body-regular text-foreground">
        <p>
          Prorating means charging only for the part of the cycle that is left
          <Citation index={1} source={sources[0]!} />. Most providers do it by default on an upgrade
          and issue a credit on a downgrade
          <Citation index={2} source={sources[1]!} />, and your plans already store the cycle length
          you need
          <Citation index={3} source={sources[2]!} />.
        </p>
        <Citations sources={sources} />
      </div>
    </TooltipProvider>
  );
}
