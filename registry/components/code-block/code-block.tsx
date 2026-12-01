"use client";

import { Check, Copy, FileCode2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";

import { cn } from "../../lib/cn";
import { TOKEN_CLASS, highlight } from "./highlight";
import type { CodeLanguage, Token } from "./highlight";

export type { CodeLanguage } from "./highlight";

export interface CodeBlockProps {
  code: string;
  language?: CodeLanguage;
  /** Shown in the header: a path, a file name. */
  filename?: ReactNode;
  /** The header's title when it is not a file: "Output", "Terminal". Overrides `filename`. */
  title?: ReactNode;
  /** Replaces the file icon in the header: a terminal, a log. */
  icon?: ReactNode;
  /** Extra buttons in the header, before copy. */
  actions?: ReactNode;
  /** false drops the header, for output that is already labelled, like a tool's in a Trace. */
  header?: boolean;
  /** small is for code inside something else: a Trace step, a tool's output. */
  size?: "default" | "small";
  /**
   * Reads each line's first character as a diff marker: `+` added, `-` removed,
   * anything else context. The marker leaves the code and takes the gutter.
   */
  diff?: boolean;
  /** While true the code is still arriving: the view follows it and a caret marks the end. */
  streaming?: boolean;
  lineNumbers?: boolean;
  /** One-based line numbers to mark. */
  highlightLines?: readonly number[];
  /** The tallest the code gets before it scrolls, in pixels. */
  maxHeight?: number;
  /** Wrap long lines instead of scrolling sideways. */
  wrap?: boolean;
  copyable?: boolean;
  className?: string;
}

/** A line's tokens, coloured from the `--syntax-*` tokens. */
export function CodeTokens({ tokens }: { tokens: readonly Token[] }) {
  return tokens.map((token, index) => (
    <span key={index} className={TOKEN_CLASS[token.kind]}>
      {token.text}
    </span>
  ));
}

/**
 * Keeps a scroll area at its end while `active`, for as long as the reader
 * leaves it there. Scrolling up lets go; scrolling back to the end rejoins.
 * Growth is watched on the content, so it needs no dependency to re-run on.
 */
export function useStickToEnd(
  viewport: RefObject<HTMLElement | null>,
  content: RefObject<HTMLElement | null>,
  active: boolean,
) {
  const pinned = useRef(true);
  useEffect(() => {
    const node = viewport.current;
    const inner = content.current;
    if (!node || !inner || !active) return;
    pinned.current = true;
    const onScroll = () => {
      pinned.current = node.scrollHeight - node.scrollTop - node.clientHeight < 24;
    };
    const observer = new ResizeObserver(() => {
      if (pinned.current) node.scrollTop = node.scrollHeight;
    });
    node.addEventListener("scroll", onScroll, { passive: true });
    observer.observe(inner);
    return () => {
      node.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [viewport, content, active]);
}

/**
 * Code an agent wrote, or is writing.
 *
 * Highlighted by a small built-in tokenizer (`highlight.ts`), coloured from
 * the foundation's `--syntax-*` tokens so it rethemes with everything else.
 * While `streaming`, the view stays on the newest line unless the reader
 * scrolls up, a caret blinks at the end, and the header says "Writing".
 * Line numbers are never selected or copied with the code.
 */
export function CodeBlock({
  code,
  language = "text",
  filename,
  streaming = false,
  lineNumbers = true,
  highlightLines = [],
  maxHeight = 320,
  wrap = false,
  copyable = true,
  title,
  icon,
  actions,
  header = true,
  size = "default",
  diff = false,
  className,
}: CodeBlockProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const { lines, kinds } = useMemo(() => {
    if (!diff) return { lines: highlight(code, language), kinds: null };
    // The markers come off before highlighting, so `+const` still reads as a keyword.
    const raw = code.split("\n");
    const markers = raw.map((line) =>
      line.startsWith("+") ? "added" : line.startsWith("-") ? "removed" : "context",
    );
    const body = raw.map((line) => (/^[+\- ]/.test(line) ? line.slice(1) : line)).join("\n");
    return { lines: highlight(body, language), kinds: markers };
  }, [code, language, diff]);
  const marked = new Set(highlightLines);
  const small = size === "small";
  const heading = title ?? filename;
  const gutter = lineNumbers || diff;

  useStickToEnd(viewport, content, streaming);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard access can be refused; the button simply does not confirm.
    }
  }

  return (
    <figure
      data-slot="code-block"
      aria-busy={streaming || undefined}
      data-size={size}
      className={cn(
        "overflow-hidden border border-border bg-card",
        small ? "rounded-lg" : "rounded-xl",
        className,
      )}
    >
      {header ? (
        <figcaption
          className={cn(
            "flex items-center gap-2 border-b border-border",
            small ? "h-8 ps-2.5 pe-1" : "h-10 ps-3 pe-1.5",
          )}
        >
          <span
            aria-hidden
            className="grid shrink-0 place-items-center text-muted-foreground [&_svg]:size-3.5"
          >
            {icon ?? <FileCode2 />}
          </span>
          {heading ? (
            <span
              className={cn(
                "min-w-0 truncate text-caption-1-regular text-foreground",
                title ? null : "font-mono",
              )}
            >
              {heading}
            </span>
          ) : null}
          {language !== "text" ? (
            <span className="text-caption-2-semibold text-text-tertiary uppercase">{language}</span>
          ) : null}
          <span className="ms-auto flex items-center gap-1">
            {streaming ? (
              <span className="flex items-center gap-1.5 pe-1.5 text-caption-1-medium text-muted-foreground">
                <span aria-hidden className="size-1.5 animate-pulse-soft rounded-full bg-primary" />
                Writing
              </span>
            ) : null}
            {actions}
            {copyable ? (
              <button
                type="button"
                onClick={copy}
                aria-label={copied ? "Copied" : "Copy code"}
                className={cn(
                  "grid cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground",
                  small ? "size-6" : "size-7",
                )}
              >
                {copied ? (
                  <Check aria-hidden className="size-3.5 animate-icon-swap text-success" />
                ) : (
                  <Copy aria-hidden className="size-3.5" />
                )}
              </button>
            ) : null}
          </span>
        </figcaption>
      ) : null}

      <div
        ref={viewport}
        // Scrollable, so reachable by keyboard.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        style={{ maxHeight }}
        className={cn(
          "overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          small ? "py-1.5" : "py-2",
        )}
      >
        <pre
          ref={content}
          className={cn(
            "m-0 font-mono text-foreground",
            small ? "text-[0.75rem] leading-[1.125rem]" : "text-[0.8125rem] leading-5",
            wrap ? "whitespace-pre-wrap break-words" : "w-max min-w-full",
          )}
        >
          <code>
            {lines.map((tokens, index) => {
              const number = index + 1;
              const last = number === lines.length;
              const kind = kinds?.[index] ?? "context";
              return (
                <span
                  key={index}
                  className={cn(
                    "grid",
                    small ? "min-h-[1.125rem] pe-3" : "min-h-5 pe-4",
                    gutter && small && "grid-cols-[2.25rem_minmax(0,1fr)]",
                    gutter && !small && "grid-cols-[3rem_minmax(0,1fr)]",
                    !gutter && (small ? "ps-3" : "ps-4"),
                    marked.has(number) && "bg-brand-subtle shadow-[inset_2px_0_0_var(--primary)]",
                    kind === "added" && "bg-success-subtle",
                    kind === "removed" && "bg-destructive-subtle",
                  )}
                >
                  {gutter ? (
                    <span
                      aria-hidden
                      className={cn(
                        "text-end text-text-tertiary tnum select-none",
                        small ? "pe-3" : "pe-4",
                        kind === "added" && "text-success-strong",
                        kind === "removed" && "text-destructive-strong",
                      )}
                    >
                      {kind === "added"
                        ? "+"
                        : kind === "removed"
                          ? "−"
                          : lineNumbers
                            ? number
                            : ""}
                    </span>
                  ) : null}
                  <span>
                    {kind !== "context" ? (
                      <span className="sr-only">{kind === "added" ? "Added: " : "Removed: "}</span>
                    ) : null}
                    <CodeTokens tokens={tokens} />
                    {streaming && last ? (
                      <span
                        aria-hidden
                        className="ms-px inline-block h-4 w-[0.5em] translate-y-[3px] animate-pulse bg-foreground"
                      />
                    ) : null}
                  </span>
                </span>
              );
            })}
          </code>
        </pre>
      </div>
    </figure>
  );
}
