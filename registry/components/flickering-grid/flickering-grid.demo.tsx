import { FlickeringGrid } from "./flickering-grid";

export function FlickeringGridDemo() {
  return (
    <div className="relative flex h-80 w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-3xl border border-border bg-background p-6 text-center">
      <FlickeringGrid className="text-primary" />
      <p className="relative text-title-1-semibold text-foreground">All systems running</p>
      <p className="relative max-w-xs text-body-regular text-muted-foreground">
        Thousands of squares on one canvas, drawn only while you can see them.
      </p>
    </div>
  );
}
