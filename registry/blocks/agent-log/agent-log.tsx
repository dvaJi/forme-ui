import type { ComponentProps, ReactNode } from "react";

import { Loader } from "../../components/loader/loader";
import { cn } from "../../lib/cn";

export interface AgentLogProps extends ComponentProps<"ol"> {
  /** Names the list for screen readers: "Research", "Steps". */
  label?: string;
}

/**
 * What an agent did, as a tree that draws itself down the page.
 *
 * ```tsx
 * <AgentLog label="Research">
 *   <AgentLogItem title="Searched the web" meta="5 results">
 *     <AgentLog>
 *       <AgentLogItem title="stripe.com/docs/billing/prorations" />
 *     </AgentLog>
 *   </AgentLogItem>
 *   <AgentLogItem status="running" title="Reading billing/plans.ts" />
 * </AgentLog>
 * <AgentLogWorking>Drafting the change</AgentLogWorking>
 * ```
 *
 * Render items as events arrive and each one animates itself in, with no
 * timers and no state: the row opens its own height so nothing below jumps,
 * the guide's branch strokes out to it, and the trunk above it — hidden while
 * that row was last — draws down to meet it. All of it is CSS keyed off the
 * DOM (`:last-child`, an element mounting), which is why the whole log is a
 * server component and nests to any depth.
 *
 * Reduced motion renders the finished tree.
 */
export function AgentLog({ label, className, ...props }: AgentLogProps) {
  return (
    <ol
      data-slot="agent-log"
      aria-label={label}
      className={cn("flex flex-col", className)}
      {...props}
    />
  );
}

export type AgentLogStatus = "done" | "running" | "error";

export interface AgentLogItemProps extends Omit<ComponentProps<"li">, "title"> {
  title: ReactNode;
  /** A second line under the title: a path, a query, an excerpt. */
  detail?: ReactNode;
  /** Right-aligned and quiet: "0.8s", "5 results". */
  meta?: ReactNode;
  /** An icon before the title. */
  icon?: ReactNode;
  /** done reads quietly, running carries a sweep of light, error is in the destructive text. */
  status?: AgentLogStatus;
  /** A nested AgentLog, for the results of this step. */
  children?: ReactNode;
}

// The elbow sits on the title's first line, not the row's middle, so a row
// whose detail wraps still branches where it starts: 4px of padding plus half
// the 20px line.
const BRANCH = "M0.5 0V8Q0.5 14 6.5 14H12";

export function AgentLogItem({
  title,
  detail,
  meta,
  icon,
  status = "done",
  className,
  children,
  ...props
}: AgentLogItemProps) {
  return (
    <li
      data-slot="agent-log-item"
      data-status={status}
      aria-current={status === "running" ? "step" : undefined}
      className={cn("group/item grid animate-row-in grid-rows-[1fr]", className)}
      {...props}
    >
      <div className="relative min-h-0 overflow-hidden ps-5">
        <svg
          viewBox="0 0 12 15"
          aria-hidden
          className="absolute start-0 top-0 h-[15px] w-3 overflow-visible text-line rtl:-scale-x-100"
        >
          <path
            d={BRANCH}
            pathLength={1}
            fill="none"
            stroke="currentColor"
            // The first branch has nothing above it to wait for; every other one
            // picks the stroke up where the trunk above it finishes.
            className="animate-draw [stroke-dasharray:1] [animation-delay:var(--duration-fast)] group-first/item:[animation-delay:0ms]"
          />
        </svg>
        {/* The trunk on to the next row. Hidden on the last row, so when a row
            arrives the one above shows its trunk and the animation plays. */}
        <span
          aria-hidden
          className="absolute start-0 top-2 bottom-0 w-px origin-top animate-grow-y bg-line group-last/item:hidden"
        />

        <div className="flex min-w-0 items-baseline gap-2 py-1">
          {icon ? (
            <span className="grid size-4 shrink-0 translate-y-[3px] place-items-center text-muted-foreground [&_svg]:size-3.5">
              {icon}
            </span>
          ) : null}
          <span
            className={cn(
              "min-w-0 flex-1 truncate text-body-2-regular",
              status === "running" && "text-sweep text-foreground",
              status === "done" && "text-muted-foreground",
              status === "error" && "text-destructive-strong",
            )}
          >
            {title}
          </span>
          {meta ? (
            <span className="shrink-0 font-mono text-caption-1-regular text-text-tertiary tnum">
              {meta}
            </span>
          ) : null}
        </div>
        {detail ? (
          <p className="-mt-0.5 truncate pb-1 text-caption-1-regular text-text-tertiary">
            {detail}
          </p>
        ) : null}
        {children}
      </div>
    </li>
  );
}

/**
 * The line under the log while the agent is still going. Deliberately off the
 * tree: the guide records what happened, and this has not happened yet.
 */
export function AgentLogWorking({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="agent-log-working"
      role="status"
      className={cn(
        "flex animate-enter items-center gap-2.5 py-1 text-body-2-medium text-foreground",
        className,
      )}
      {...props}
    >
      <Loader variant="dots" label="" className="w-4 text-muted-foreground" />
      <span className="min-w-0 truncate text-sweep">{children}</span>
    </div>
  );
}
