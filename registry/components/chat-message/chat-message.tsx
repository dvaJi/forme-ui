"use client";

import { useState } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface ChatMessageProps extends Omit<ComponentProps<"article">, "role"> {
  from: "user" | "assistant";
  /** Shown beside an assistant message. An avatar, a logo. */
  avatar?: ReactNode;
  /** Who is speaking, for screen readers and the visible name. */
  name?: string;
  /** Draws a caret after the content while a reply is still arriving. */
  streaming?: boolean;
  /** The plain text to copy. The copy action appears only when this is set. */
  copyText?: string;
  onRetry?: () => void;
  /** Called with the reader's verdict. The thumbs appear only when this is set. */
  onFeedback?: (value: "up" | "down") => void;
}

/**
 * One turn of a conversation.
 *
 * The two sides are deliberately different shapes rather than two colours of
 * bubble: the person's message is a compact bubble on the right, the assistant's
 * is full-width prose on the left, because one is a question and the other is
 * a document someone will read, copy from and scroll. The actions under an
 * assistant turn rest at low contrast and come forward on hover or focus — they
 * are always present, so touch and keyboard reach them without a hover state.
 */
export function ChatMessage({
  from,
  avatar,
  name,
  streaming,
  copyText,
  onRetry,
  onFeedback,
  className,
  children,
  ...props
}: ChatMessageProps) {
  if (from === "user") {
    return (
      <article
        data-slot="chat-message"
        data-from="user"
        aria-label={name ? `${name} said` : "You said"}
        className={cn("flex justify-end", className)}
        {...props}
      >
        <div
          data-slot="chat-message-content"
          className="max-w-[80%] rounded-2xl rounded-ee-md bg-secondary px-3.5 py-2.5 text-body-regular whitespace-pre-wrap text-secondary-foreground"
        >
          {children}
        </div>
      </article>
    );
  }

  const actions = copyText !== undefined || onRetry || onFeedback;

  return (
    <article
      data-slot="chat-message"
      data-from="assistant"
      aria-label={name ? `${name} said` : "Assistant said"}
      aria-busy={streaming || undefined}
      className={cn("group flex gap-3", className)}
      {...props}
    >
      {avatar ? (
        <div className="mt-0.5 grid size-7 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-card text-muted-foreground [&_svg]:size-4">
          {avatar}
        </div>
      ) : null}
      <div className="min-w-0 flex-1">
        {name ? <p className="mb-1 text-caption-1-semibold text-foreground">{name}</p> : null}
        <div
          data-slot="chat-message-content"
          className="text-body-regular text-foreground [&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1 [&_code]:py-px [&_code]:text-[0.8125rem] [&_p+p]:mt-3 [&_strong]:font-semibold"
        >
          {children}
          {streaming ? (
            <span
              aria-hidden
              className="ms-0.5 inline-block h-[1.1em] w-[0.45em] translate-y-[0.2em] animate-pulse rounded-[1px] bg-foreground"
            />
          ) : null}
        </div>
        {actions && !streaming ? (
          <div className="mt-2 flex items-center gap-0.5 opacity-60 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
            {copyText !== undefined ? <CopyAction text={copyText} /> : null}
            {onRetry ? (
              <Action label="Regenerate" onClick={onRetry}>
                <path d="M13 8a5 5 0 1 1-1.46-3.54M13 3v2.5h-2.5" />
              </Action>
            ) : null}
            {onFeedback ? <Feedback onFeedback={onFeedback} /> : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}

function Action({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "grid size-7 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground",
        pressed && "text-brand hover:text-brand",
      )}
    >
      <svg
        viewBox="0 0 16 16"
        aria-hidden
        className="size-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </button>
  );
}

function CopyAction({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <>
      <Action
        label={copied ? "Copied" : "Copy"}
        onClick={async () => {
          await navigator.clipboard?.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        }}
      >
        {copied ? (
          <path d="m3.5 8.5 3 3 6-7" />
        ) : (
          <>
            <rect x="5.25" y="5.25" width="8" height="8" rx="1.5" />
            <path d="M10.75 5.25V4.25a1.5 1.5 0 0 0-1.5-1.5h-5a1.5 1.5 0 0 0-1.5 1.5v5a1.5 1.5 0 0 0 1.5 1.5h1" />
          </>
        )}
      </Action>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </>
  );
}

function Feedback({ onFeedback }: { onFeedback: (value: "up" | "down") => void }) {
  const [value, setValue] = useState<"up" | "down" | null>(null);
  const pick = (next: "up" | "down") => {
    setValue(next);
    onFeedback(next);
  };
  return (
    <>
      <Action label="Good response" pressed={value === "up"} onClick={() => pick("up")}>
        <path d="M5.5 7v6.25M5.5 7l2.4-4.3a1.2 1.2 0 0 1 2.2.84L9.5 6h3a1.25 1.25 0 0 1 1.22 1.52l-1.1 4.75a1.25 1.25 0 0 1-1.22.98H5.5m0-6.25h-2v6.25h2" />
      </Action>
      <Action label="Bad response" pressed={value === "down"} onClick={() => pick("down")}>
        <path d="M10.5 9V2.75M10.5 9l-2.4 4.3a1.2 1.2 0 0 1-2.2-.84L6.5 10h-3a1.25 1.25 0 0 1-1.22-1.52l1.1-4.75A1.25 1.25 0 0 1 4.6 2.75h5.9m0 6.25h2V2.75h-2" />
      </Action>
    </>
  );
}
