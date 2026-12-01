import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/cn";
import { Trace, TraceDescription, TraceItem, TraceRow, TraceTitle } from "../trace/trace";
import type { TraceStatusValue } from "../trace/trace";

export type TaskStatus = "pending" | "running" | "done" | "failed" | "cancelled";

export interface Task {
  id: string;
  title: ReactNode;
  /** A short line under the title: a file name, a count, an error. */
  detail?: ReactNode;
  status: TaskStatus;
  /** 0–100 for a running task whose progress is known. A spinner otherwise. */
  progress?: number;
}

export interface TaskListProps extends Omit<ComponentProps<"div">, "title"> {
  tasks: readonly Task[];
  /** Heading for the list, e.g. "Building the billing page". */
  title?: ReactNode;
}

const statusText = {
  pending: "Not started",
  running: "In progress",
  done: "Done",
  failed: "Failed",
  cancelled: "Cancelled",
} satisfies Record<TaskStatus, string>;

/** A task's status as a Trace line: the tick, cross and ring are the task list's own. */
const TRACE_STATUS = {
  pending: "pending",
  running: "running",
  done: "done",
  failed: "error",
  cancelled: "done",
} satisfies Record<TaskStatus, TraceStatusValue>;

/**
 * An agent's plan, and how far it has got.
 *
 * A Trace underneath, so a plan reads like the rest of an agent's steps: one
 * line per task, joined by the same hairline. Stateless: hand it the current
 * tasks on every update and it draws them. Every change is still shown happening, because the rows are
 * keyed by id and the motion is CSS on the class that changed:
 * - a new task opens its own height, so the plan grows rather than jumps;
 * - finishing one draws its tick and strikes its title through, left to right;
 * - a running task shows a ring that fills with `progress`, or spins without;
 * - the count rolls and the bar slides.
 *
 * Each status is also written out for a screen reader, so nothing depends on
 * seeing the motion, and reduced motion lands on the end state.
 */
export function TaskList({ tasks, title, className, ...props }: TaskListProps) {
  const done = tasks.filter((task) => task.status === "done").length;
  // A dropped task is resolved too: the bar can finish without it being done.
  const resolved = done + tasks.filter((task) => task.status === "cancelled").length;
  const finished = tasks.length > 0 && resolved === tasks.length;
  return (
    <div
      data-slot="task-list"
      className={cn("rounded-xl border border-border bg-card lit edge p-4", className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-3 px-1 pb-3">
        <p className="text-body-semibold text-foreground">{title ?? "Tasks"}</p>
        <p
          className={cn(
            "flex overflow-hidden text-caption-1-regular text-muted-foreground tnum",
            finished && "text-success-strong",
          )}
        >
          <span key={done} className="animate-roll-in">
            {done}
          </span>
          &nbsp;of {tasks.length}
        </p>
      </div>
      <div aria-hidden className="mx-1 mb-3 h-1 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-enter ease-standard",
            finished ? "bg-success" : "bg-primary",
          )}
          style={{ width: `${tasks.length ? (resolved / tasks.length) * 100 : 0}%` }}
        />
      </div>
      <Trace label={typeof title === "string" ? title : "Tasks"}>
        {tasks.map((task) => (
          <TraceItem
            key={task.id}
            status={TRACE_STATUS[task.status]}
            aria-current={task.status === "running" ? "step" : undefined}
          >
            <TraceRow
              className={cn(
                "items-start gap-3 py-2 transition-[background-color] duration-standard ease-standard",
                task.status === "running" && "bg-accent",
              )}
            >
              <StatusIcon status={task.status} progress={task.progress} />
              <span className="min-w-0 flex-1">
                <TraceTitle
                  className={cn(
                    "block whitespace-normal",
                    (task.status === "done" ||
                      task.status === "cancelled" ||
                      task.status === "pending") &&
                      "text-muted-foreground",
                  )}
                >
                  {/* The strike is a 1px line drawn as a background, so it
                      follows a title that wraps and grows from the left. */}
                  <span
                    className={cn(
                      "box-decoration-clone bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-[position:0_55%] bg-no-repeat transition-[background-size] duration-enter ease-standard",
                      (task.status === "done" || task.status === "cancelled") &&
                        "bg-[length:100%_1px]",
                    )}
                  >
                    {task.title}
                  </span>
                  <span className="sr-only">, {statusText[task.status]}</span>
                </TraceTitle>
                {task.detail ? (
                  <TraceDescription
                    className={cn(
                      "mt-0.5 block",
                      task.status === "failed"
                        ? "text-destructive-strong"
                        : "text-muted-foreground",
                    )}
                  >
                    {task.detail}
                  </TraceDescription>
                ) : null}
              </span>
              {task.status === "running" && task.progress !== undefined ? (
                <span className="shrink-0 pt-px text-caption-1-regular text-muted-foreground tnum">
                  {Math.round(task.progress)}%
                </span>
              ) : null}
            </TraceRow>
          </TraceItem>
        ))}
      </Trace>
    </div>
  );
}

function StatusIcon({ status, progress }: { status: TaskStatus; progress?: number }) {
  const base = "relative mt-0.5 grid size-4 shrink-0 place-items-center rounded-full";
  if (status === "done") {
    return (
      <span aria-hidden className={cn(base, "animate-pop-in bg-success text-background")}>
        <svg viewBox="0 0 16 16" className="size-2.5">
          <path
            d="m3.5 8.5 3 3 6-7"
            pathLength={1}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-draw [stroke-dasharray:1] [animation-delay:var(--duration-fast)]"
          />
        </svg>
      </span>
    );
  }
  if (status === "failed" || status === "cancelled") {
    return (
      <span
        aria-hidden
        className={cn(
          base,
          "animate-pop-in",
          status === "failed" ? "bg-destructive text-background" : "bg-muted text-muted-foreground",
        )}
      >
        <svg viewBox="0 0 16 16" className="size-2.5">
          <path
            d={status === "failed" ? "m5 5 6 6m0-6-6 6" : "M4.5 8h7"}
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
    );
  }
  if (status === "running") {
    const known = progress !== undefined;
    return (
      <svg
        viewBox="0 0 16 16"
        aria-hidden
        className={cn(
          "relative mt-0.5 size-4 shrink-0 -rotate-90 text-brand",
          !known && "animate-spin",
        )}
      >
        <circle
          cx="8"
          cy="8"
          r="6"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeWidth="2"
        />
        <circle
          cx="8"
          cy="8"
          r="6"
          pathLength={100}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={`${known ? Math.max(2, Math.min(100, progress)) : 25} 100`}
          className="transition-[stroke-dasharray] duration-enter ease-standard"
        />
      </svg>
    );
  }
  return (
    <span aria-hidden className={cn(base, "border border-dashed border-control-border-hover")} />
  );
}
