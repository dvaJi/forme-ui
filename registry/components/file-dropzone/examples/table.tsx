"use client";

import {
  Download,
  FileArchive,
  FileImage,
  FileSpreadsheet,
  FileText,
  RotateCw,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "../../../lib/cn";
import { Badge } from "../../badge/badge";
import { Button } from "../../button/button";
import { formatBytes, useFileDrop } from "../file-dropzone";

type Status = "uploading" | "done" | "failed";

interface Row {
  id: string;
  name: string;
  size: number;
  progress: number;
  status: Status;
  /** Set for a picked file, so the download button hands back what was chosen. */
  url?: string;
}

function iconFor(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext)) return FileImage;
  if (["csv", "xls", "xlsx", "numbers"].includes(ext)) return FileSpreadsheet;
  if (["zip", "gz", "rar", "7z"].includes(ext)) return FileArchive;
  return FileText;
}

/** A percent ring: the stroke draws round as the transfer runs. */
function Ring({ value }: { value: number }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className="size-4 -rotate-90">
      <circle cx="10" cy="10" r="8" fill="none" strokeWidth="2.5" className="stroke-muted" />
      <circle
        cx="10"
        cy="10"
        r="8"
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray="100"
        strokeDashoffset={100 - value}
        className="stroke-primary transition-[stroke-dashoffset] duration-data ease-standard"
      />
    </svg>
  );
}

export function TableExample() {
  const [rows, setRows] = useState<Row[]>([
    { id: "a", name: "contract-signed.pdf", size: 412_000, progress: 100, status: "done" },
    { id: "b", name: "revenue-2026.xlsx", size: 1_980_000, progress: 100, status: "done" },
    { id: "c", name: "brand-assets.zip", size: 48_300_000, progress: 62, status: "failed" },
  ]);
  const [urls] = useState(() => new Set<string>());
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);

  // A pretend transfer; replace it with your upload's progress events.
  const active = rows.some((row) => row.status === "uploading");
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      setRows((current) =>
        current.map((row) => {
          if (row.status !== "uploading") return row;
          const progress = Math.min(100, row.progress + 5 + Math.random() * 15);
          return { ...row, progress, status: progress >= 100 ? "done" : "uploading" };
        }),
      );
    }, 220);
    return () => clearInterval(timer);
  }, [active]);

  const { dragging, dropProps, inputProps, open } = useFileDrop({
    maxSize: 100 * 1024 * 1024,
    onFiles: (files) =>
      setRows((current) => [
        ...current,
        ...files.map((file) => {
          const url = URL.createObjectURL(file);
          urls.add(url);
          return {
            id: crypto.randomUUID(),
            name: file.name,
            size: file.size,
            progress: 0,
            status: "uploading" as const,
            url,
          };
        }),
      ]),
  });

  function remove(row: Row) {
    if (row.url) {
      URL.revokeObjectURL(row.url);
      urls.delete(row.url);
    }
    setRows((current) => current.filter((entry) => entry.id !== row.id));
  }

  const action =
    "grid size-7 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none hover:bg-ghost-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40";

  return (
    // The whole table takes a drop, so there is no separate zone to aim for.
    <div
      {...dropProps}
      className={cn(
        "w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-card lit edge",
        "data-[dragging]:border-primary data-[dragging]:bg-brand-subtle",
      )}
    >
      <input {...inputProps} aria-label="Upload files" />
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div>
          <p className="text-body-medium text-foreground">Documents</p>
          <p className="text-caption-1-regular text-muted-foreground">
            {dragging ? "Drop to add to this folder" : "Drop files on the table, or upload them."}
          </p>
        </div>
        <Button size="small" leadingIcon={Upload} onClick={open}>
          Upload
        </Button>
      </div>
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border text-caption-1-medium text-muted-foreground">
            <th className="px-4 py-2">Name</th>
            <th className="hidden px-4 py-2 sm:table-cell">Size</th>
            <th className="px-4 py-2">Status</th>
            <th className="w-0 px-4 py-2">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const Icon = iconFor(row.name);
            return (
              <tr
                key={row.id}
                className="animate-enter border-b border-border last:border-0 hover:bg-accent"
              >
                <td className="max-w-0 px-4 py-2.5">
                  <span className="flex items-center gap-2.5">
                    <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                    <span className="truncate text-body-2-medium text-foreground">{row.name}</span>
                  </span>
                </td>
                <td className="hidden px-4 py-2.5 text-caption-1-medium whitespace-nowrap text-muted-foreground tnum sm:table-cell">
                  {formatBytes(row.size)}
                </td>
                <td className="px-4 py-2.5 whitespace-nowrap">
                  {row.status === "uploading" ? (
                    <span className="inline-flex items-center gap-2 text-caption-1-medium text-muted-foreground tnum">
                      <Ring value={row.progress} />
                      {Math.round(row.progress)}%
                    </span>
                  ) : row.status === "done" ? (
                    <Badge variant="success" size="sm">
                      Uploaded
                    </Badge>
                  ) : (
                    <Badge variant="destructive" size="sm">
                      Failed
                    </Badge>
                  )}
                </td>
                <td className="px-3 py-2.5">
                  <span className="flex items-center justify-end gap-0.5">
                    {row.status === "failed" ? (
                      <button
                        type="button"
                        aria-label={`Retry ${row.name}`}
                        onClick={() =>
                          setRows((current) =>
                            current.map((entry) =>
                              entry.id === row.id
                                ? { ...entry, status: "uploading", progress: 0 }
                                : entry,
                            ),
                          )
                        }
                        className={action}
                      >
                        <RotateCw aria-hidden className="size-3.5" />
                      </button>
                    ) : (
                      <a
                        href={row.url}
                        download={row.name}
                        aria-label={`Download ${row.name}`}
                        aria-disabled={!row.url || row.status !== "done"}
                        onClick={(event) => {
                          if (!row.url || row.status !== "done") event.preventDefault();
                        }}
                        className={cn(
                          action,
                          (!row.url || row.status !== "done") && "cursor-not-allowed opacity-40",
                        )}
                      >
                        <Download aria-hidden className="size-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      aria-label={`Delete ${row.name}`}
                      onClick={() => remove(row)}
                      className={action}
                    >
                      <Trash2 aria-hidden className="size-3.5" />
                    </button>
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
