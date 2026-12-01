import { Check } from "lucide-react";

import { Button } from "../button/button";
import { ShineBorder } from "./shine-border";

export function ShineBorderDemo() {
  return (
    <ShineBorder className="w-full max-w-sm" innerClassName="p-6">
      <div className="flex items-center justify-between">
        <p className="text-title-1-semibold">Team</p>
        <span className="rounded-full bg-brand-subtle px-2 py-0.5 text-caption-2-semibold text-brand-strong">
          Recommended
        </span>
      </div>
      <p className="mt-3 text-[2.25rem] leading-none font-semibold tracking-[-0.03em]">
        $49 <span className="text-body-regular font-normal text-muted-foreground">per month</span>
      </p>
      <ul className="mt-5 flex flex-col gap-2 text-body-2-regular text-muted-foreground">
        {["Unlimited projects", "10 seats included", "Priority support"].map((line) => (
          <li key={line} className="flex items-center gap-2">
            <Check aria-hidden className="size-3.5 text-brand" />
            {line}
          </li>
        ))}
      </ul>
      <Button className="mt-6 w-full">Start a trial</Button>
    </ShineBorder>
  );
}
