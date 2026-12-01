import { Kbd, KbdGroup } from "./kbd";

export function KbdDemo() {
  return (
    <div className="flex flex-col gap-4 text-body-2-regular text-muted-foreground">
      <p className="flex items-center gap-2">
        Open the command menu <KbdGroup keys={["⌘", "K"]} />
      </p>
      <p className="flex items-center gap-2">
        Save <KbdGroup keys={["Ctrl", "S"]} />
      </p>
      <p className="flex items-center gap-2">
        Close any panel with <Kbd>Esc</Kbd>
      </p>
    </div>
  );
}
