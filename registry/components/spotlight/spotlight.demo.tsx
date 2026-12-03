import { Spotlight } from "./spotlight";

export function SpotlightDemo() {
  return (
    <div className="relative flex h-80 w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-3xl border border-border bg-background p-6 text-center">
      <Spotlight />
      <p className="relative text-title-1-semibold text-foreground">Move your pointer here</p>
      <p className="relative max-w-xs text-body-regular text-muted-foreground">
        The light eases after it, and drifts back when you leave.
      </p>
    </div>
  );
}
