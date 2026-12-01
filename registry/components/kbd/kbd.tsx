import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";

/**
 * A key, as printed on a keyboard.
 *
 * A real `<kbd>`, so a screen reader and a copy-paste both get the semantics. The
 * bottom border is heavier than the others, which is the whole trick: it reads as
 * a keycap at eleven pixels where a uniform outline reads as a tag.
 */
export function Kbd({
  className,
  unstyled,
  ...props
}: ComponentProps<"kbd"> & {
  unstyled?: boolean;
}) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        unstyled
          ? ""
          : "inline-flex h-5 min-w-5 items-center justify-center gap-0.5 rounded-sm border border-b-2 border-border bg-muted px-1 font-sans text-caption-2-medium text-muted-foreground [&_svg]:size-3",
        className,
      )}
      {...props}
    />
  );
}

export interface KbdGroupProps extends ComponentProps<"span"> {
  keys: readonly string[];
  /**
   * `keys` draws one keycap per key, for shortcuts listed in menus and prose.
   * `pill` draws the chord as one rounded hint, for the end of a search trigger;
   * it brightens with a `group` ancestor's hover.
   */
  variant?: "keys" | "pill";
}

/** A chord: keys pressed together, with the separator hidden from assistive tech. */
export function KbdGroup({ keys, variant = "keys", className, ...props }: KbdGroupProps) {
  if (variant === "pill") {
    return (
      <kbd
        data-slot="kbd-group"
        className={cn(
          "inline-flex h-6 shrink-0 items-center gap-0.5 rounded-full border border-border px-2 font-sans text-caption-2-medium text-muted-foreground group-hover:border-control-border-hover group-hover:text-foreground",
          className,
        )}
        {...props}
      >
        {keys.map((key, index) => (
          <span key={`${key}-${index}`}>{key}</span>
        ))}
      </kbd>
    );
  }

  return (
    <span
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    >
      {keys.map((key, index) => (
        <Kbd key={`${key}-${index}`}>{key}</Kbd>
      ))}
    </span>
  );
}
