import { Bold, Italic, Underline } from "lucide-react";

import { Toggle, ToggleGroup } from "./toggle-group";

export function ToggleGroupDemo() {
  return (
    <div className="flex flex-col gap-6">
      <ToggleGroup defaultValue={["bold"]} aria-label="Text formatting">
        <Toggle value="bold" aria-label="Bold">
          <Bold aria-hidden className="size-4" />
        </Toggle>
        <Toggle value="italic" aria-label="Italic">
          <Italic aria-hidden className="size-4" />
        </Toggle>
        <Toggle value="underline" aria-label="Underline">
          <Underline aria-hidden className="size-4" />
        </Toggle>
      </ToggleGroup>

      <ToggleGroup defaultValue={["compact"]} aria-label="Density">
        <Toggle value="cozy">Cozy</Toggle>
        <Toggle value="compact">Compact</Toggle>
        <Toggle value="dense">Dense</Toggle>
      </ToggleGroup>
    </div>
  );
}
