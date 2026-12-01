"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { Check, ChevronDown, CircleAlert, ShieldQuestion, X } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";
import { Badge } from "../badge/badge";
import type { BadgeVariant } from "../badge/badge";
import { Button } from "../button/button";
import { Loader } from "../loader/loader";

export type ToolApprovalStatus =
  | "pending"
  | "approved"
  | "denied"
  | "running"
  | "complete"
  | "error";

export interface ToolApprovalParameter {
  label: ReactNode;
  value: ReactNode;
}

export interface ToolApprovalProps {
  /** The tool's name, in mono: `delete_branch`, `send_email`. */
  tool: ReactNode;
  title?: ReactNode;
  /** What will happen, in a sentence the reader can say yes or no to. */
  description?: ReactNode;
  /** The arguments the agent wants to call it with. */
  parameters?: readonly ToolApprovalParameter[];
  status?: ToolApprovalStatus;
  /** Opens the parameters. Closed by default, so the question is read before the details. */
  defaultOpen?: boolean;
  onApprove?: () => void;
  /** Shows "Always allow" when set. */
  onAlwaysAllow?: () => void;
  onDeny?: () => void;
  className?: string;
}

const STATUS = {
  pending: { label: "Needs approval", variant: "warning" },
  approved: { label: "Approved", variant: "success" },
  denied: { label: "Denied", variant: "neutral" },
  running: { label: "Running", variant: "brand" },
  complete: { label: "Done", variant: "success" },
  error: { label: "Failed", variant: "destructive" },
} satisfies Record<ToolApprovalStatus, { label: string; variant: BadgeVariant }>;

/**
 * An agent asking before it acts.
 *
 * The question comes first and the arguments sit one click below it, so the
 * reader decides on what will happen before reading how. While pending, the
 * three answers sit in a footer; once answered, the footer folds itself away
 * (its height, not a jump) and the badge carries the outcome — the card stays
 * in the transcript as a record of what was allowed.
 *
 * "Allow once" is the filled button because it is the answer that scopes
 * permission tightest; "Always allow" is never the default.
 */
export function ToolApproval({
  tool,
  title = "Allow this tool to run?",
  description,
  parameters = [],
  status = "pending",
  defaultOpen = false,
  onApprove,
  onAlwaysAllow,
  onDeny,
  className,
}: ToolApprovalProps) {
  const pending = status === "pending";
  const state = STATUS[status];

  return (
    <section
      data-slot="tool-approval"
      data-status={status}
      aria-label={typeof title === "string" ? title : "Tool approval"}
      aria-busy={status === "running" || undefined}
      className={cn("rounded-xl border border-border bg-card lit edge", className)}
    >
      <div className="flex items-start gap-3 p-3.5">
        <span
          aria-hidden
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-md border border-border bg-background text-muted-foreground [&_svg]:size-4",
            status === "error" && "text-destructive-strong",
          )}
        >
          {status === "running" ? (
            <Loader variant="ring" label="" />
          ) : status === "error" ? (
            <CircleAlert />
          ) : status === "denied" ? (
            <X />
          ) : status === "approved" || status === "complete" ? (
            <Check className="animate-icon-swap" />
          ) : (
            <ShieldQuestion />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-body-medium text-foreground">{title}</p>
              <p className="truncate font-mono text-caption-1-regular text-muted-foreground">
                {tool}
              </p>
            </div>
            <Badge key={status} variant={state.variant} className="shrink-0 animate-enter">
              {state.label}
            </Badge>
          </div>
          {description ? (
            <p className="mt-2 text-body-2-regular text-muted-foreground">{description}</p>
          ) : null}

          {parameters.length ? (
            <Collapsible.Root defaultOpen={defaultOpen} className="mt-2">
              <Collapsible.Trigger className="group -ms-1.5 flex h-7 cursor-pointer items-center gap-1 rounded-md px-1.5 text-caption-1-medium text-muted-foreground hover:bg-accent hover:text-foreground">
                Details
                <ChevronDown
                  aria-hidden
                  className="size-3.5 transition-transform duration-standard ease-standard group-data-[panel-open]:rotate-180"
                />
              </Collapsible.Trigger>
              <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-standard ease-standard data-[ending-style]:h-0 data-[starting-style]:h-0">
                <dl className="well mt-1.5 grid gap-1.5 rounded-lg bg-muted p-3">
                  {parameters.map((parameter, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)] gap-3 text-caption-1-regular"
                    >
                      <dt className="text-muted-foreground">{parameter.label}</dt>
                      <dd className="min-w-0 font-mono break-words text-foreground">
                        {parameter.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Collapsible.Panel>
            </Collapsible.Root>
          ) : null}
        </div>
      </div>

      {/* Kept mounted so answering folds it away; inert once it is gone. */}
      <div
        inert={!pending}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-standard ease-standard",
          pending ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-t border-border px-3.5 py-3">
            <Button size="small" onClick={onApprove}>
              Allow once
            </Button>
            {onAlwaysAllow ? (
              <Button size="small" variant="secondary" onClick={onAlwaysAllow}>
                Always allow
              </Button>
            ) : null}
            <Button size="small" variant="ghost" className="ms-auto" onClick={onDeny}>
              Deny
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
