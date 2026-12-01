import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface EmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** The one thing to do next. An empty state without one is a dead end. */
  action?: ReactNode;
}

/**
 * What a list, a table or a page says when it has nothing in it yet.
 *
 * The icon sits on a small stack of offset tiles rather than alone: a lone icon in
 * a blank area reads as an error, while a stack reads as "things will go here".
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  children,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-12 text-center",
        className,
      )}
      {...props}
    >
      {icon ? (
        <div aria-hidden className="relative mb-5 size-12">
          <span className="absolute inset-0 -rotate-12 rounded-xl border border-border bg-muted" />
          <span className="absolute inset-0 rotate-6 rounded-xl border border-border bg-surface" />
          <span className="absolute inset-0 grid place-items-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm [&_svg]:size-5">
            {icon}
          </span>
        </div>
      ) : null}
      <p className="text-title-2-semibold text-foreground">{title}</p>
      {description ? (
        <p className="mt-1.5 max-w-sm text-body-2-regular text-muted-foreground">{description}</p>
      ) : null}
      {action ? <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div> : null}
      {children}
    </div>
  );
}
