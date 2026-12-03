import { DotPattern } from "./dot-pattern";

export function DotPatternDemo() {
  return (
    <div className="relative flex h-80 w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-3xl border border-border bg-background p-6 text-center">
      <DotPattern />
      <p className="relative text-title-1-semibold text-foreground">Nothing here yet</p>
      <p className="relative max-w-xs text-body-regular text-muted-foreground">
        Projects you create appear on this board.
      </p>
    </div>
  );
}
