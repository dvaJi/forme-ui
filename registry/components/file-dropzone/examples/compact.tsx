"use client";

import { FileText, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "../../../lib/cn";
import { Button } from "../../button/button";
import { useFileDrop } from "../file-dropzone";

const MAX_FILES = 5;

interface Pick {
  id: string;
  file: File;
  url: string | null;
}

export function CompactExample() {
  const [picks, setPicks] = useState<Pick[]>([]);
  const [error, setError] = useState<string | null>(null);
  const left = MAX_FILES - picks.length;

  // Release every preview URL when the field goes away.
  const [urls] = useState(() => new Set<string>());
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);

  const { dragging, dropProps, inputProps, open } = useFileDrop({
    accept: "image/*,.pdf",
    maxFiles: left,
    maxSize: 5 * 1024 * 1024,
    disabled: left === 0,
    onFiles: (files) => {
      setError(null);
      setPicks((current) => [
        ...current,
        ...files.map((file) => {
          const url = file.type.startsWith("image/") ? URL.createObjectURL(file) : null;
          if (url) urls.add(url);
          return { id: crypto.randomUUID(), file, url };
        }),
      ]);
    },
    onReject: (messages) => setError(messages[0] ?? null),
  });

  function remove(pick: Pick) {
    if (pick.url) {
      URL.revokeObjectURL(pick.url);
      urls.delete(pick.url);
    }
    setPicks((current) => current.filter((entry) => entry.id !== pick.id));
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      {/* One strip for the button, the picks and the count: a form field, not a page section. */}
      <div
        {...dropProps}
        className={cn(
          "flex min-h-16 flex-wrap items-center gap-2 rounded-xl border border-dashed border-control-border-hover bg-card p-2",
          "data-[dragging]:border-primary data-[dragging]:bg-brand-subtle",
        )}
      >
        <input {...inputProps} aria-label="Attach files" />
        <Button variant="secondary" size="small" leadingIcon={Plus} onClick={open} disabled={!left}>
          Add files
        </Button>
        {picks.map((pick) => (
          <span
            key={pick.id}
            className="group/pick relative size-12 shrink-0 animate-enter overflow-hidden rounded-md border border-border bg-muted"
          >
            {pick.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pick.url} alt={pick.file.name} className="size-full object-cover" />
            ) : (
              <span className="grid size-full place-items-center text-muted-foreground">
                <FileText aria-hidden className="size-5" />
                <span className="sr-only">{pick.file.name}</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => remove(pick)}
              aria-label={`Remove ${pick.file.name}`}
              // Revealed on hover for a tidy strip, always there for touch and the keyboard.
              className="absolute top-0.5 right-0.5 grid size-5 cursor-pointer place-items-center rounded-sm bg-card text-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-fine:opacity-0 pointer-fine:group-hover/pick:opacity-100 pointer-fine:focus-visible:opacity-100"
            >
              <X aria-hidden className="size-3" />
            </button>
          </span>
        ))}
        <span className="ml-auto px-1 text-caption-1-medium text-muted-foreground tnum">
          {dragging ? "Drop to attach" : `${picks.length} / ${MAX_FILES}`}
        </span>
      </div>
      {error ? (
        <p role="alert" className="text-caption-1-regular text-destructive-strong">
          {error}
        </p>
      ) : (
        <p className="text-caption-1-regular text-muted-foreground">
          Images or PDFs, up to 5 MB each. Drop them anywhere on the strip.
        </p>
      )}
    </div>
  );
}
