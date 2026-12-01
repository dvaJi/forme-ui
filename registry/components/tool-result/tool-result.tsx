"use client";

import { Braces, Check, Copy, RotateCcw, SquareTerminal, Wrench } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";
import { CodeTokens, useStickToEnd } from "../code-block/code-block";
import { highlight } from "../code-block/highlight";
import type { CodeLanguage } from "../code-block/highlight";
import {
  Trace,
  TraceContent,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceStatus,
  TraceTitle,
  TraceTrigger,
} from "../trace/trace";
import type { TraceStatusValue } from "../trace/trace";

export type ToolResultStatus = "running" | "success" | "error" | "cancelled";

export interface ToolResultProps {
  /** The tool's name, in mono: `bash`, `fetch`, `search_docs`. */
  tool: ReactNode;
  /** What it did, in words: "Ran the test suite". */
  title: ReactNode;
  status?: ToolResultStatus;
  /** terminal and request draw their own icon; pass `icon` for anything else. */
  kind?: "terminal" | "request" | "custom";
  icon?: ReactNode;
  /** Quiet text after the title: "1.2s", "200 OK". */
  meta?: ReactNode;
  /** The output. ToolOutput for text, or anything else. */
  children?: ReactNode;
  defaultOpen?: boolean;
  /** Folds the output away when the call finishes, leaving the header as a summary. */
  collapseOnComplete?: boolean;
  /** The tallest the output gets before it scrolls, in pixels. */
  maxHeight?: number;
  /** Text for the copy button. No button without it. */
  copyText?: string;
  /** Shows "Run again" once the call has finished. */
  onRetry?: () => void;
  className?: string;
}

const TRACE_STATUS = {
  running: "running",
  success: "done",
  error: "error",
  cancelled: "done",
} satisfies Record<ToolResultStatus, TraceStatusValue>;

/**
 * One tool call and what came back.
 *
 * A Trace line — the tool's icon, what it did, the tool's name and how it went
 * — over its output, so a call reads like every other step an agent takes and
 * sits in a Trace beside them. The line is a complete summary, so the output
 * can fold away when the call finishes (`collapseOnComplete`) and the
 * transcript keeps a receipt rather than a wall of logs. While it runs the
 * output stays open and follows the newest line unless the reader scrolls up.
 */
export function ToolResult({
  tool,
  title,
  status = "running",
  kind = "custom",
  icon,
  meta,
  children,
  defaultOpen = true,
  collapseOnComplete = true,
  maxHeight = 240,
  copyText,
  onRetry,
  className,
}: ToolResultProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const running = status === "running";
  const [open, setOpen] = useState(defaultOpen || running);
  const [copied, setCopied] = useState(false);

  // Adjusted during render, so the panel never paints in the old state first.
  const [wasRunning, setWasRunning] = useState(running);
  if (wasRunning !== running) {
    setWasRunning(running);
    if (running) setOpen(true);
    else if (collapseOnComplete) setOpen(false);
  }

  useStickToEnd(viewport, content, running && open);

  const glyph =
    icon ??
    (kind === "terminal" ? <SquareTerminal /> : kind === "request" ? <Braces /> : <Wrench />);

  async function copy() {
    if (!copyText) return;
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard access can be refused; the button simply does not confirm.
    }
  }

  return (
    <Trace data-slot="tool-result" data-status={status} className={cn("-mx-1.5", className)}>
      <TraceItem status={TRACE_STATUS[status]} open={open} onOpenChange={setOpen}>
        <TraceTrigger>
          <TraceIcon>{glyph}</TraceIcon>
          <TraceTitle>{title}</TraceTitle>
          <TraceDescription className="hidden font-mono sm:block">{tool}</TraceDescription>
          <TraceStatus>
            {status === "cancelled" ? "Cancelled" : meta}
            {status === "success" ? <span className="sr-only">Done</span> : null}
          </TraceStatus>
        </TraceTrigger>

        <TraceContent>
          <div className="well overflow-hidden rounded-lg bg-muted">
            <div
              ref={viewport}
              role="log"
              // Scrollable, so reachable by keyboard.
              // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
              style={{ maxHeight }}
              className="overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
              <div ref={content} className="p-3">
                {children}
              </div>
            </div>
            {(copyText || onRetry) && !running ? (
              <div className="flex items-center gap-0.5 border-t border-border px-1.5 py-1">
                {copyText ? (
                  <button
                    type="button"
                    onClick={copy}
                    aria-label={copied ? "Copied" : "Copy output"}
                    className="grid size-7 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    {copied ? (
                      <Check aria-hidden className="size-3.5 animate-icon-swap text-success" />
                    ) : (
                      <Copy aria-hidden className="size-3.5" />
                    )}
                  </button>
                ) : null}
                {onRetry ? (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 text-caption-1-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    <RotateCcw aria-hidden className="size-3.5" />
                    Run again
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </TraceContent>
      </TraceItem>
    </Trace>
  );
}

export interface ToolOutputProps {
  children: string;
  /** Highlights the output; plain text by default. */
  language?: CodeLanguage;
  className?: string;
}

/** Text a tool printed: mono, wrapped rather than scrolled sideways. */
export function ToolOutput({ children, language = "text", className }: ToolOutputProps) {
  const lines = useMemo(() => highlight(children, language), [children, language]);
  return (
    <pre
      className={cn(
        "m-0 font-mono text-[0.8125rem] leading-5 break-words whitespace-pre-wrap text-foreground",
        className,
      )}
    >
      {lines.map((tokens, index) => (
        <span key={index} className="block min-h-5">
          <CodeTokens tokens={tokens} />
        </span>
      ))}
    </pre>
  );
}
