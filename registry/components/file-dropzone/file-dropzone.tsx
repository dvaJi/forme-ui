"use client";

import { useId, useRef, useState } from "react";
import type { ChangeEvent, DragEvent, ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface FileDropOptions {
  /** Passed to the file input, and checked again on drop, where the browser does not. */
  accept?: string;
  multiple?: boolean;
  /** Bytes. Files over this are rejected with a message rather than silently dropped. */
  maxSize?: number;
  /** How many files may be taken at once. Extra files are rejected by name. */
  maxFiles?: number;
  disabled?: boolean;
  /** Receives only the files that passed every check. */
  onFiles?: (files: File[]) => void;
  /** Receives a message for each rejected file. */
  onReject?: (messages: string[]) => void;
}

/**
 * The behaviour of a drop target, without its look: the checks, the drag
 * state and a hidden file input. Spread `dropProps` on whatever should take
 * the drop — an avatar, a banner, a whole grid — and render `<input
 * {...inputProps} />` inside it. Make the target a `<label htmlFor={inputId}>`
 * and clicking, Enter, Space and the native picker work with no keyboard code;
 * or call `open()` from any button.
 */
export function useFileDrop({
  accept,
  multiple = true,
  maxSize,
  maxFiles,
  disabled,
  onFiles,
  onReject,
}: FileDropOptions) {
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  // dragenter and dragleave fire for every child crossed, so a counter is the only
  // reliable way to know the pointer has really left the zone.
  const depth = useRef(0);

  function take(list: FileList | null) {
    if (!list || disabled) return;
    const accepted: File[] = [];
    const rejected: string[] = [];
    const limit = multiple ? (maxFiles ?? Infinity) : 1;
    for (const file of Array.from(list)) {
      if (accepted.length >= limit) rejected.push(`${file.name} is over the limit of ${limit}.`);
      else if (accept && !matches(file, accept))
        rejected.push(`${file.name} is not an accepted type.`);
      else if (maxSize && file.size > maxSize)
        rejected.push(`${file.name} is larger than ${formatBytes(maxSize)}.`);
      else accepted.push(file);
    }
    if (accepted.length) onFiles?.(accepted);
    if (rejected.length) onReject?.(rejected);
  }

  function onDrag(event: DragEvent, delta: 1 | -1 | 0) {
    event.preventDefault();
    if (disabled) return;
    depth.current = Math.max(0, depth.current + delta);
    setDragging(depth.current > 0);
  }

  return {
    dragging,
    inputId,
    open: () => input.current?.click(),
    dropProps: {
      "data-dragging": dragging || undefined,
      onDragEnter: (event: DragEvent) => onDrag(event, 1),
      onDragLeave: (event: DragEvent) => onDrag(event, -1),
      onDragOver: (event: DragEvent) => onDrag(event, 0),
      onDrop: (event: DragEvent) => {
        event.preventDefault();
        depth.current = 0;
        setDragging(false);
        take(event.dataTransfer.files);
      },
    },
    inputProps: {
      ref: input,
      id: inputId,
      type: "file" as const,
      className: "sr-only",
      accept,
      multiple,
      disabled,
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        take(event.target.files);
        // Reset so choosing the same file twice still fires a change.
        event.target.value = "";
      },
    },
  };
}

export interface FileDropzoneProps extends FileDropOptions {
  label?: ReactNode;
  /** Shown under the label, e.g. "PNG, JPG or PDF up to 10 MB". */
  hint?: ReactNode;
  className?: string;
}

/**
 * A drop target that is also a button.
 *
 * The whole zone is a `<label>` for a visually hidden file input, so clicking,
 * Enter, Space and the native picker all work without a line of keyboard code,
 * and the input keeps its place in the tab order. Drag events only add the drop
 * path and the highlight.
 *
 * `accept` is enforced twice because the browser enforces it once: the picker
 * filters by it, but a drop hands over whatever was dragged. For a target with
 * another shape, build it on `useFileDrop`.
 */
export function FileDropzone({
  label = "Drop files here or browse",
  hint,
  className,
  ...options
}: FileDropzoneProps) {
  const { dragging, inputId, dropProps, inputProps } = useFileDrop(options);

  return (
    // The drag handlers are the pointer-only path. Every other path — click,
    // Enter, Space, a screen reader — goes through the real file input inside.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <label
      htmlFor={inputId}
      data-slot="file-dropzone"
      {...dropProps}
      className={cn(
        "group relative flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-control-border-hover bg-card px-6 py-10 text-center",
        "hover:border-control-border-active hover:bg-accent",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
        "data-[dragging]:border-primary data-[dragging]:bg-brand-subtle",
        options.disabled && "pointer-events-none opacity-50",
        className,
      )}
    >
      <input {...inputProps} />
      <span
        aria-hidden
        className="grid size-10 place-items-center rounded-xl border border-border bg-card lit edge text-muted-foreground transition-[translate] duration-standard group-data-[dragging]:-translate-y-1 group-data-[dragging]:text-brand"
      >
        <svg viewBox="0 0 20 20" fill="none" className="size-5">
          <path
            d="M10 13V3.5m0 0L6.5 7M10 3.5 13.5 7M3.5 12.5v2a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="grid gap-1">
        <span className="text-body-medium text-foreground">
          {dragging ? "Release to upload" : label}
        </span>
        {hint ? <span className="text-caption-1-regular text-muted-foreground">{hint}</span> : null}
      </span>
    </label>
  );
}

/** `accept` syntax: extensions (`.pdf`), exact types (`image/png`) and wildcards (`image/*`). */
function matches(file: File, accept: string): boolean {
  return accept.split(",").some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (!rule) return false;
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith("/*")) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
    return file.type.toLowerCase() === rule;
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let size = bytes / 1024;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit++;
  }
  return `${size.toFixed(size < 10 ? 1 : 0)} ${units[unit]}`;
}
