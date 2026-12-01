import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";

export type ToggleGroupProps = ComponentProps<typeof ToggleGroupPrimitive>;

/**
 * A group of toggles that share a value, or several.
 *
 * The `toggle` variant is what makes the group read as one control rather than as
 * a row of separate buttons: the gap is the divider, and the selected one is
 * filled while its neighbours stay quiet.
 */
export function ToggleGroup({
  className,
  toggle,
  ...props
}: ToggleGroupProps & { toggle?: "default" | "outline" }) {
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-toggle={toggle ?? "default"}
      className={cn("inline-flex items-center gap-0.5", toggle === "outline" && "gap-1", className)}
      {...props}
    />
  );
}

export interface ToggleProps extends ComponentProps<typeof TogglePrimitive> {
  /** Render destructive: for a toggle that turns something off on purpose. */
  destructive?: boolean;
}

export function Toggle({ className, destructive, ...props }: ToggleProps) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(
        "inline-flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-md px-2.5 text-body-2-medium",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "disabled:pointer-events-none disabled:opacity-50",
        destructive
          ? "text-muted-foreground hover:text-destructive data-[pressed]:bg-destructive/10 data-[pressed]:text-destructive"
          : "text-muted-foreground hover:bg-accent hover:text-foreground data-[pressed]:bg-foreground/[0.06] data-[pressed]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}
