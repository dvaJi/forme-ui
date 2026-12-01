"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { Check, ChevronDown, Copy, FileCode2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";
import { CodeTokens, useStickToEnd } from "../code-block/code-block";
import { highlight } from "../code-block/highlight";
import type { CodeLanguage } from "../code-block/highlight";

export type FileDiffLineType = "added" | "removed" | "context";

export interface FileDiffLine {
  type?: FileDiffLineType;
  /** The line's number before the change. Omit on added lines. */
  oldLine?: number;
  /** The line's number after the change. Omit on removed lines. */
  newLine?: number;
  content: string;
}

export interface FileDiffProps {
  /** The path, shown in the header. */
  file: ReactNode;
  lines: readonly FileDiffLine[];
  language?: CodeLanguage;
  /** While true the diff is still being written: it stays open and follows the newest line. */
  streaming?: boolean;
  defaultOpen?: boolean;
  /** Folds the diff away when streaming finishes, leaving the header as a summary. */
  collapseOnComplete?: boolean;
  /** The tallest the lines get before they scroll, in pixels. */
  maxHeight?: number;
  /** Text for the copy button. No button without it. */
  copyText?: string;
  className?: string;
}

const SIGN = { added: "+", removed: "−", context: "" } as const;

/**
 * A change to one file, the way an agent applies it: a header that summarises
 * it, over the lines it touched.
 *
 * - The header carries the path, the counts and a five-square bar of their
 *   proportion, so a folded diff still says how big it was.
 * - While `streaming` it opens, follows the newest line unless the reader
 *   scrolls up, and new lines fade in as they arrive. When it finishes it
 *   folds itself away (`collapseOnComplete`), because a finished diff in a
 *   transcript is a receipt, not something to read again.
 * - Added and removed lines carry the success and destructive tints, and the
 *   sign is a real character, so the change survives without colour.
 * - The code is highlighted as one file, so a comment opened on one line
 *   stays a comment on the next.
 */
export function FileDiff({
  file,
  lines,
  language = "text",
  streaming = false,
  defaultOpen = true,
  collapseOnComplete = true,
  maxHeight = 280,
  copyText,
  className,
}: FileDiffProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultOpen || streaming);
  const [copied, setCopied] = useState(false);

  // Open when writing starts, fold when it stops: adjusted during render, not
  // in an effect, so the panel never paints in the old state first.
  const [wasStreaming, setWasStreaming] = useState(streaming);
  if (wasStreaming !== streaming) {
    setWasStreaming(streaming);
    if (streaming) setOpen(true);
    else if (collapseOnComplete) setOpen(false);
  }

  const tokens = useMemo(
    () => highlight(lines.map((line) => line.content).join("\n"), language),
    [lines, language],
  );
  const added = lines.filter((line) => line.type === "added").length;
  const removed = lines.filter((line) => line.type === "removed").length;
  // GitHub's five squares: the change's mix at a glance.
  const greens = added + removed ? Math.round((added / (added + removed)) * 5) : 0;
  const reds = added + removed ? 5 - greens : 0;

  useStickToEnd(viewport, content, streaming && open);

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
    <Collapsible.Root
      data-slot="file-diff"
      open={open}
      onOpenChange={setOpen}
      aria-busy={streaming || undefined}
      className={cn("overflow-hidden rounded-xl border border-border bg-card", className)}
    >
      <div className="flex h-10 items-center gap-1 pe-1.5">
        <Collapsible.Trigger className="group flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 ps-3 pe-1 text-start">
          <FileCode2 aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 truncate font-mono text-caption-1-regular text-foreground">
            {file}
          </span>
          <span className="flex shrink-0 items-center gap-1.5 font-mono text-caption-1-medium tnum">
            {added ? <span className="text-success-strong">+{added}</span> : null}
            {removed ? <span className="text-destructive-strong">−{removed}</span> : null}
            <span className="sr-only">
              {added} added, {removed} removed
            </span>
          </span>
          <span aria-hidden className="hidden shrink-0 gap-px sm:flex">
            {Array.from({ length: 5 }, (_, index) => (
              <span
                key={index}
                className={cn(
                  "size-2 rounded-[2px]",
                  index < greens
                    ? "bg-success"
                    : index < greens + reds
                      ? "bg-destructive"
                      : "bg-muted",
                )}
              />
            ))}
          </span>
          <span className="ms-auto flex shrink-0 items-center gap-1.5 text-caption-1-medium text-muted-foreground">
            {streaming ? (
              <>
                <span aria-hidden className="size-1.5 animate-pulse-soft rounded-full bg-primary" />
                Writing
              </>
            ) : (
              <Check aria-label="Applied" className="size-3.5 animate-icon-swap text-success" />
            )}
          </span>
          <ChevronDown
            aria-hidden
            className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-standard ease-standard group-data-[panel-open]:rotate-180"
          />
        </Collapsible.Trigger>
        {copyText ? (
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? "Copied" : "Copy diff"}
            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            {copied ? (
              <Check aria-hidden className="size-3.5 animate-icon-swap text-success" />
            ) : (
              <Copy aria-hidden className="size-3.5" />
            )}
          </button>
        ) : null}
      </div>

      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden border-t border-border transition-[height] duration-standard ease-standard data-[ending-style]:h-0 data-[starting-style]:h-0">
        <div
          ref={viewport}
          // Scrollable, so reachable by keyboard.
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          style={{ maxHeight }}
          className="overflow-auto py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          <div
            ref={content}
            className="w-max min-w-full font-mono text-[0.8125rem] leading-5 whitespace-pre text-foreground"
          >
            {lines.map((line, index) => {
              const type = line.type ?? "context";
              return (
                <div
                  key={index}
                  className={cn(
                    "grid animate-fade-in grid-cols-[2.5rem_2.5rem_1.5rem_minmax(0,1fr)] pe-4",
                    type === "added" && "bg-success-subtle",
                    type === "removed" && "bg-destructive-subtle",
                  )}
                >
                  <span aria-hidden className="pe-2 text-end text-text-tertiary tnum select-none">
                    {line.oldLine}
                  </span>
                  <span aria-hidden className="pe-2 text-end text-text-tertiary tnum select-none">
                    {line.newLine}
                  </span>
                  <span
                    className={cn(
                      "text-center select-none",
                      type === "added" && "text-success-strong",
                      type === "removed" && "text-destructive-strong",
                    )}
                  >
                    {SIGN[type]}
                    {type === "context" ? null : (
                      <span className="sr-only">{type === "added" ? " added" : " removed"}</span>
                    )}
                  </span>
                  <span>
                    <CodeTokens tokens={tokens[index] ?? []} />
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
