import { AnimatedGridPattern } from "./animated-grid-pattern";

export function AnimatedGridPatternDemo() {
  return (
    <div className="relative flex h-80 w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-3xl border border-border bg-background p-6 text-center">
      <AnimatedGridPattern />
      <p className="relative text-title-1-semibold text-foreground">Built on a grid</p>
      <p className="relative max-w-xs text-body-regular text-muted-foreground">
        A few squares at a time, each lighting up somewhere new.
      </p>
    </div>
  );
}
