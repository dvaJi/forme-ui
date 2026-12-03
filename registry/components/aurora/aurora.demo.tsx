import { Aurora } from "./aurora";

export function AuroraDemo() {
  return (
    <div className="relative flex h-96 w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-3xl border border-border bg-background p-10 text-center">
      <Aurora />
      <p className="relative text-headline-semibold text-foreground">Ship the whole sky</p>
      <p className="relative max-w-sm text-body-regular text-muted-foreground">
        Curtains of light folding as they drift, in the theme's own colours.
      </p>
    </div>
  );
}
