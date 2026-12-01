"use client";

import { ArrowUp, Paperclip, Square, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent, ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface AgentComposerProps {
  /** Called with the text and any attached files. The field clears itself. */
  onSubmit: (message: { text: string; files: File[] }) => void;
  /** While true, send becomes stop and a light runs round the edge. */
  busy?: boolean;
  onStop?: () => void;
  placeholder?: string;
  /** Accessible name for the field. */
  label?: string;
  /** Shows the paperclip. */
  attachments?: boolean;
  /** Beside the send button: a model name, a model picker, a toggle. */
  controls?: ReactNode;
  /** The quiet row under the composer: the model, the provider, a message count. */
  status?: ReactNode;
  disabled?: boolean;
  className?: string;
}

/**
 * The composer of an agent app: one rounded field with round controls flush
 * inside it, and a status row beneath.
 *
 * - **The edge says it is working.** While `busy`, a short stroke of the accent
 *   runs round the outline, so the place you would type is the place that
 *   shows the agent is busy. A solid stroke, not a gradient border: it is the
 *   comet the loader uses, drawn on the composer's own shape.
 * - **Send becomes Stop in place,** so the pointer is already where it needs
 *   to be.
 * - Enter sends, Shift+Enter breaks a line, and an IME composition never sends
 *   half a word. The field grows with its text, then scrolls.
 * - The radius is concentric with the controls: 36px circles inset 8px make a
 *   26px outer corner, so the field is a pill on one line and stays even as it
 *   grows.
 *
 * PromptInput is the general composer, with a toolbar row and pasted images.
 * This is the compact one, for an agent you mostly talk to.
 */
export function AgentComposer({
  onSubmit,
  busy = false,
  onStop,
  placeholder = "Ask me anything",
  label = "Message",
  attachments = true,
  controls,
  status,
  disabled,
  className,
}: AgentComposerProps) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const empty = !text.trim() && files.length === 0;

  function send(event?: FormEvent) {
    event?.preventDefault();
    if (busy) {
      onStop?.();
      return;
    }
    if (empty || disabled) return;
    onSubmit({ text: text.trim(), files });
    setText("");
    setFiles([]);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (!busy) send();
  }

  return (
    <div data-slot="agent-composer" className={cn("flex w-full flex-col gap-2", className)}>
      {/* A pointer convenience on the frame; the textarea is reachable by keyboard. */}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <form
        onSubmit={send}
        // The frame is the field: a click on its padding focuses the text.
        onMouseDown={(event) => {
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          field.current?.focus();
        }}
        className={cn(
          "relative flex cursor-text flex-col rounded-[26px] border border-input bg-card lit edge p-2",
          "has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:ring-4 has-[textarea:focus-visible]:ring-brand-subtle",
          disabled && "opacity-60",
        )}
      >
        <svg
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 size-full overflow-visible transition-opacity duration-standard ease-standard",
            busy ? "opacity-100" : "opacity-0",
          )}
        >
          <rect
            width="100%"
            height="100%"
            rx="26"
            fill="none"
            pathLength={100}
            strokeDasharray="14 86"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="animate-[loader-comet_2.4s_linear_infinite] stroke-primary"
          />
        </svg>

        {files.length > 0 ? (
          <ul aria-label="Attachments" className="flex flex-wrap gap-1.5 px-1 pb-2">
            {files.map((file, index) => (
              <li
                key={`${file.name}-${index}`}
                className="flex max-w-56 animate-pop-in items-center gap-1.5 rounded-full border border-border bg-muted py-1 ps-2.5 pe-1 text-caption-1-medium"
              >
                <span className="min-w-0 truncate">{file.name}</span>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => setFiles(files.filter((_, other) => other !== index))}
                  className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X aria-hidden className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="flex items-end gap-2">
          {attachments ? (
            <label
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-button-secondary text-muted-foreground hover:text-foreground has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring"
              title="Attach files"
            >
              <input
                type="file"
                multiple
                aria-label="Attach files"
                disabled={disabled}
                onChange={(event) => {
                  const picked = [...(event.currentTarget.files ?? [])];
                  setFiles((current) => [...current, ...picked]);
                  event.currentTarget.value = "";
                }}
                className="sr-only"
              />
              <Paperclip aria-hidden className="size-4" />
            </label>
          ) : null}

          <label htmlFor={id} className="sr-only">
            {label}
          </label>
          <textarea
            id={id}
            ref={field}
            rows={1}
            value={text}
            disabled={disabled}
            placeholder={placeholder}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKeyDown}
            className="field-sizing-content max-h-48 min-h-9 min-w-0 flex-1 resize-none bg-transparent px-1.5 py-2 text-body-regular text-foreground outline-none placeholder:text-muted-foreground"
          />

          {controls ? (
            <div className="flex shrink-0 items-center self-center">{controls}</div>
          ) : null}

          {busy ? (
            <button
              key="stop"
              type="submit"
              aria-label="Stop generating"
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-button-secondary bg-button-secondary text-foreground hover:border-control-border-hover/60 active:border-control-border-active/40"
            >
              <Square aria-hidden className="size-3.5 animate-icon-swap fill-current" />
            </button>
          ) : (
            <button
              key="send"
              type="submit"
              aria-label="Send message"
              disabled={empty || disabled}
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-button-primary text-primary-foreground disabled:cursor-default disabled:opacity-40"
            >
              <ArrowUp aria-hidden className="size-4 animate-icon-swap" />
            </button>
          )}
        </div>
      </form>

      {status ? (
        <div className="flex min-h-6 items-center justify-between gap-3 px-3 text-caption-1-regular text-muted-foreground [&_svg]:size-3.5">
          {status}
        </div>
      ) : null}

      <p aria-live="polite" className="sr-only">
        {busy ? "Generating a response" : ""}
      </p>
    </div>
  );
}
