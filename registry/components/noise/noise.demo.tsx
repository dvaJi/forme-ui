import { Noise } from "./noise";

export function NoiseDemo() {
  return (
    <div className="relative flex h-80 w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-3xl border border-border bg-muted p-6 text-center">
      <Noise />
      <p className="relative text-title-1-semibold text-foreground">A little grain</p>
      <p className="relative max-w-xs text-body-regular text-muted-foreground">
        Felt more than seen: it takes the flatness off a large surface.
      </p>
    </div>
  );
}
