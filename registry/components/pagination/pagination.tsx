import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";

export interface PaginationProps extends ComponentProps<"nav"> {
  page: number;
  pageCount: number;
  /** Builds the link for a page. Links rather than callbacks, so every page is shareable. */
  hrefFor: (page: number) => string;
  /** Pages shown either side of the current one before collapsing into an ellipsis. */
  siblings?: number;
}

/**
 * The page numbers to show, with `null` for a gap.
 *
 * The first and last page are always present, so a reader can always jump to the
 * ends. A gap of exactly one page shows that page instead of an ellipsis — an
 * ellipsis standing in for a single number takes the same room and hides it.
 */
export function pageRange(page: number, pageCount: number, siblings = 1): (number | null)[] {
  const start = Math.max(2, page - siblings);
  const end = Math.min(pageCount - 1, page + siblings);
  const pages: (number | null)[] = [1];

  if (start === 3) pages.push(2);
  else if (start > 3) pages.push(null);

  for (let current = start; current <= end; current++) pages.push(current);

  if (end === pageCount - 2) pages.push(pageCount - 1);
  else if (end < pageCount - 2) pages.push(null);

  if (pageCount > 1) pages.push(pageCount);
  return pages;
}

const item =
  "inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-body-medium tabular-nums";

/**
 * Pagination as links, rendered on the server.
 *
 * Previous and next stay in place on the first and last page, rendered as inert
 * spans, so the numbers never shift sideways under the pointer as someone clicks
 * through.
 */
export function Pagination({
  page,
  pageCount,
  hrefFor,
  siblings = 1,
  className,
  ...props
}: PaginationProps) {
  const pages = pageRange(page, pageCount, siblings);

  return (
    <nav
      aria-label="Pagination"
      data-slot="pagination"
      className={cn("flex items-center gap-1", className)}
      {...props}
    >
      <Edge direction="previous" target={page > 1 ? hrefFor(page - 1) : null} />
      <ul className="flex items-center gap-1">
        {pages.map((entry, index) =>
          entry === null ? (
            <li
              key={`gap-${index}`}
              aria-hidden
              className="grid h-8 w-6 place-items-center text-text-tertiary"
            >
              …
            </li>
          ) : (
            <li key={entry}>
              <a
                href={hrefFor(entry)}
                aria-current={entry === page ? "page" : undefined}
                aria-label={`Page ${entry}`}
                className={cn(
                  item,
                  entry === page
                    ? "bg-brand-subtle font-medium text-brand-strong"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {entry}
              </a>
            </li>
          ),
        )}
      </ul>
      <Edge direction="next" target={page < pageCount ? hrefFor(page + 1) : null} />
    </nav>
  );
}

function Edge({ direction, target }: { direction: "previous" | "next"; target: string | null }) {
  const label = direction === "previous" ? "Previous" : "Next";
  const icon = (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className={cn("size-4", direction === "next" && "rotate-180")}
    >
      <path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
  const content =
    direction === "previous" ? (
      <>
        {icon}
        <span className="hidden sm:inline">{label}</span>
      </>
    ) : (
      <>
        <span className="hidden sm:inline">{label}</span>
        {icon}
      </>
    );

  if (!target) {
    return (
      <span aria-disabled="true" className={cn(item, "gap-1 text-text-disabled")}>
        {content}
      </span>
    );
  }

  return (
    <a
      href={target}
      rel={direction === "previous" ? "prev" : "next"}
      aria-label={`${label} page`}
      className={cn(item, "gap-1 text-muted-foreground hover:bg-accent hover:text-foreground")}
    >
      {content}
    </a>
  );
}
