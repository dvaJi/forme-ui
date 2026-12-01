"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent, ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface PromptInputProps {
  /** Called with the text and the attached files. Clear the field by returning. */
  onSubmit: (prompt: { text: string; files: File[] }) => void;
  /** While true the send button becomes a stop button and calls `onStop`. */
  streaming?: boolean;
  onStop?: () => void;
  placeholder?: string;
  /** Accessible name for the field. */
  label?: string;
  /** Allows attachments through a paperclip button and by pasting images. */
  attachments?: boolean;
  /** Controls in the footer, left of the send button: a model picker, toggles. */
  toolbar?: ReactNode;
  disabled?: boolean;
  className?: string;
}

/**
 * The composer at the bottom of every chat.
 *
 * What makes it feel native rather than like a textarea in a box:
 * - Enter sends, Shift+Enter breaks a line, and an IME composition (Japanese,
 *   Chinese, Korean input) never sends half a word.
 * - It grows with the text using `field-sizing`, up to a ceiling, then scrolls.
 * - Clicking anywhere on the frame focuses the field, not just on the text area.
 * - Pasted images become attachments instead of vanishing.
 * - Send becomes Stop while a response streams, in the same place, so the
 *   pointer is already where it needs to be.
 */
export function PromptInput({
  onSubmit,
  streaming = false,
  onStop,
  placeholder = "Ask anything…",
  label = "Message",
  attachments = true,
  toolbar,
  disabled,
  className,
}: PromptInputProps) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const empty = !text.trim() && files.length === 0;

  function send(event?: FormEvent) {
    event?.preventDefault();
    if (streaming) {
      onStop?.();
      return;
    }
    if (empty || disabled) return;
    onSubmit({ text: text.trim(), files });
    setText("");
    setFiles([]);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  }

  return (
    <form
      data-slot="prompt-input"
      onSubmit={send}
      // The whole frame is the field's target. A mouse-only convenience: the
      // keyboard already lands in the textarea.
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) {
          event.preventDefault();
          field.current?.focus();
        }
      }}
      className={cn(
        "flex cursor-text flex-col gap-2 rounded-xl border border-input bg-card lit edge p-2 transition-[box-shadow]",
        "has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:ring-4 has-[textarea:focus-visible]:ring-brand-subtle",
        disabled && "opacity-60",
        className,
      )}
    >
      {files.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5 px-1 pt-1">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex max-w-56 items-center gap-2 rounded-xl border border-border bg-card py-1 ps-1 pe-1.5 animate-pop-in"
            >
              <FileThumb file={file} />
              <span className="min-w-0 truncate text-caption-1-medium">{file.name}</span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}
                className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <svg viewBox="0 0 16 16" aria-hidden className="size-3">
                  <path
                    d="m4.5 4.5 7 7m0-7-7 7"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </li>
          ))}
        </ul>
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
        onPaste={(event) => {
          if (!attachments) return;
          const pasted = Array.from(event.clipboardData.files);
          if (pasted.length) {
            event.preventDefault();
            setFiles((current) => [...current, ...pasted]);
          }
        }}
        className="field-sizing-content max-h-52 min-h-11 w-full resize-none bg-transparent px-2.5 py-2 text-body-regular text-foreground outline-none placeholder:text-muted-foreground"
      />

      <div className="flex items-center gap-1.5">
        {attachments ? (
          <label className="grid size-8 cursor-pointer place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring">
            <input
              type="file"
              multiple
              className="sr-only"
              aria-label="Attach files"
              onChange={(event) => {
                const picked = Array.from(event.target.files ?? []);
                setFiles((current) => [...current, ...picked]);
                event.target.value = "";
              }}
            />
            <svg viewBox="0 0 16 16" aria-hidden className="size-4">
              <path
                d="M13.25 7.5 8.1 12.65a3.25 3.25 0 0 1-4.6-4.6l5.3-5.3a2.17 2.17 0 0 1 3.07 3.07L6.6 11.08a1.08 1.08 0 0 1-1.53-1.53L9.9 4.72"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </label>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">{toolbar}</div>

        <button
          type="submit"
          aria-label={streaming ? "Stop generating" : "Send message"}
          disabled={!streaming && (empty || disabled)}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-button-primary text-primary-foreground transition-[opacity] duration-fast disabled:cursor-not-allowed disabled:bg-muted disabled:text-text-disabled disabled:shadow-none"
        >
          {streaming ? (
            <span aria-hidden className="size-2.5 rounded-[2px] bg-current" />
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden className="size-4">
              <path
                d="M8 13V3.5M3.75 7.5 8 3.25l4.25 4.25"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      </div>
    </form>
  );
}

/** A thumbnail for an image, a document glyph for anything else. */
function FileThumb({ file }: { file: File }) {
  // An object URL holds the whole file in memory until it is revoked, and a chat
  // sees a lot of pasted screenshots, so it is released when the chip goes.
  const url = useMemo(
    () => (file.type.startsWith("image/") ? URL.createObjectURL(file) : null),
    [file],
  );
  useEffect(() => () => (url ? URL.revokeObjectURL(url) : undefined), [url]);
  if (url) {
    return (
      // A local object URL, so a plain img: there is nothing for an image
      // optimiser to fetch.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={url} alt="" className="size-6 shrink-0 rounded-md object-cover" />
    );
  }
  return (
    <span className="grid size-6 shrink-0 place-items-center rounded-md bg-muted text-caption-2-semibold text-muted-foreground uppercase">
      {file.name.split(".").pop()?.slice(0, 3) ?? "?"}
    </span>
  );
}
