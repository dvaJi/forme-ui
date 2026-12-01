import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface BreadcrumbItem {
  label: ReactNode;
  /** Omit on the last item: it is the current page, which is not a link. */
  href?: string;
}

/**
 * Where the page sits in the hierarchy.
 *
 * A `<nav>` with an ordered list, the current page marked `aria-current`, and the
 * separators drawn with CSS so a screen reader reads "Projects, Forme, Settings"
 * rather than "Projects slash Forme slash Settings". Composed from data rather
 * than parts because every breadcrumb is the same shape: a list of labels, most
 * of them links.
 */
export function Breadcrumb({
  items,
  className,
  ...props
}: ComponentProps<"nav"> & { items: readonly BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" data-slot="breadcrumb" className={className} {...props}>
      <ol className="flex flex-wrap items-center gap-1.5 text-body-2-regular text-muted-foreground">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li
              key={index}
              className={cn(
                "inline-flex items-center gap-1.5",
                !last && "after:text-text-tertiary after:content-['/']",
              )}
            >
              {item.href && !last ? (
                <a href={item.href} className="rounded-sm hover:text-foreground">
                  {item.label}
                </a>
              ) : (
                <span aria-current={last ? "page" : undefined} className="text-foreground">
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
