import { Beams } from "./beams";

export function BeamsDemo() {
  return (
    <div className="relative flex h-96 w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-3xl border border-border bg-background p-6 text-center">
      <Beams />
      <p className="relative text-headline-semibold text-foreground">Built in the light</p>
      <p className="relative max-w-sm text-body-regular text-muted-foreground">
        Shafts of light from above, each on its own cycle.
      </p>
    </div>
  );
}
