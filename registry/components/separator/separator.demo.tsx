import { Separator } from "./separator";

export function SeparatorDemo() {
  return (
    <div className="w-full max-w-xs">
      <p className="text-body-regular">Above the line</p>
      <Separator className="my-3" />
      <p className="text-body-regular text-muted-foreground">Below it</p>
    </div>
  );
}
