import { GridPattern } from "./grid-pattern";

const lit = [
  [4, 1],
  [6, 2],
  [9, 1],
  [11, 3],
  [3, 4],
  [8, 5],
] as const;

export function GridPatternDemo() {
  return (
    <div className="relative flex h-80 w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-3xl border border-border bg-background p-6 text-center">
      <GridPattern cells={lit} className="text-primary" />
      <p className="relative text-title-1-semibold text-foreground">Measured twice</p>
      <p className="relative max-w-xs text-body-regular text-muted-foreground">
        A hairline grid with a few squares picked out. No JavaScript at all.
      </p>
    </div>
  );
}
