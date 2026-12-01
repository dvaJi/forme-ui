"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";
import { Checkbox } from "../checkbox/checkbox";

export interface DataTableColumn<Row> {
  /** Stable id for the column. Also the sort key. */
  id: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  /** Makes the column sortable by this value. */
  sortValue?: (row: Row) => string | number;
  /** Numbers and money align to the end, so their digits line up. */
  align?: "start" | "end";
  /** Hide below `sm` — for the columns a phone can do without. */
  hideOnMobile?: boolean;
  className?: string;
}

export interface DataTableProps<Row> {
  rows: readonly Row[];
  columns: readonly DataTableColumn<Row>[];
  getRowId: (row: Row) => string;
  /** Accessible name for the table. */
  label: string;
  /** Adds a checkbox column. Selection is reported by id. */
  selectable?: boolean;
  onSelectionChange?: (ids: string[]) => void;
  /** Rendered in the toolbar while rows are selected — bulk actions go here. */
  selectionActions?: (ids: string[]) => ReactNode;
  /** Adds a search field that matches against this text. */
  searchText?: (row: Row) => string;
  /** Rows per page. Omit to show everything. */
  pageSize?: number;
  /** Shown when there are no rows, or none match the search. */
  empty?: ReactNode;
  className?: string;
}

type Sort = { id: string; direction: "ascending" | "descending" } | null;

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

/**
 * A table for the screens that are mostly a table: sort, search, select, page.
 *
 * Columns are data, rows are data, and every cell is yours to render — so a
 * status badge, an avatar or a menu goes in a cell without the table knowing
 * about it. What the table owns is the behaviour people expect and rarely get
 * right: `aria-sort` on the sorted header, a select-all that is indeterminate
 * when some rows are picked, a selection that survives sorting and paging, and
 * a header that sticks while the body scrolls.
 *
 * This is deliberately client-side over the rows it is given. For a server-
 * paginated table, keep the markup and move `sorted` and `visible` to the server.
 */
export function DataTable<Row>({
  rows,
  columns,
  getRowId,
  label,
  selectable = false,
  onSelectionChange,
  selectionActions,
  searchText,
  pageSize,
  empty = "No results.",
  className,
}: DataTableProps<Row>) {
  const [sort, setSort] = useState<Sort>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle || !searchText) return rows;
    return rows.filter((row) => searchText(row).toLowerCase().includes(needle));
  }, [rows, query, searchText]);

  const sorted = useMemo(() => {
    const column = sort && columns.find((entry) => entry.id === sort.id);
    if (!sort || !column?.sortValue) return filtered;
    const value = column.sortValue;
    const factor = sort.direction === "ascending" ? 1 : -1;
    return filtered.toSorted((a, b) => {
      const left = value(a);
      const right = value(b);
      return (
        factor *
        (typeof left === "number" && typeof right === "number"
          ? left - right
          : collator.compare(String(left), String(right)))
      );
    });
  }, [filtered, sort, columns]);

  const pageCount = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  const current = Math.min(page, pageCount - 1);
  const visible = pageSize ? sorted.slice(current * pageSize, (current + 1) * pageSize) : sorted;

  const visibleIds = visible.map(getRowId);
  const pickedOnPage = visibleIds.filter((id) => selected.has(id)).length;

  function updateSelection(next: Set<string>) {
    setSelected(next);
    onSelectionChange?.([...next]);
  }

  function toggleSort(id: string) {
    // Three states: ascending, descending, then back to the original order.
    setSort((previous) =>
      previous?.id !== id
        ? { id, direction: "ascending" }
        : previous.direction === "ascending"
          ? { id, direction: "descending" }
          : null,
    );
  }

  const ids = [...selected];

  return (
    <div data-slot="data-table" className={cn("flex flex-col gap-3", className)}>
      {searchText || selectable ? (
        <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
          {searchText ? (
            <div className="relative w-full sm:w-64">
              <svg
                viewBox="0 0 16 16"
                aria-hidden
                className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              >
                <circle
                  cx="7"
                  cy="7"
                  r="4.25"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="m10.25 10.25 3 3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <input
                type="search"
                aria-label={`Search ${label}`}
                placeholder="Search…"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(0);
                }}
                className="h-9 w-full rounded-md border border-control-border bg-card well ps-8 pe-3 text-body-regular text-foreground placeholder:text-text-disabled hover:border-control-border-hover focus-visible:border-ring"
              />
            </div>
          ) : null}
          {selectable && selected.size > 0 ? (
            <div className="flex items-center gap-2 animate-fade-in">
              <span aria-live="polite" className="text-body-2-regular text-muted-foreground">
                {selected.size} selected
              </span>
              {selectionActions?.(ids)}
              <button
                type="button"
                onClick={() => updateSelection(new Set())}
                className="h-8 cursor-pointer rounded-md px-2 text-body-2-medium text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                Clear
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="max-h-[32rem] overflow-auto rounded-xl border border-border bg-card">
        <table aria-label={label} className="w-full border-collapse text-start">
          <thead className="sticky top-0 z-10 bg-card shadow-[inset_0_-1px_0_var(--border)]">
            <tr>
              {selectable ? (
                <th scope="col" className="w-10 ps-4 pe-0">
                  <Checkbox
                    aria-label="Select all rows on this page"
                    checked={visible.length > 0 && pickedOnPage === visible.length}
                    indeterminate={pickedOnPage > 0 && pickedOnPage < visible.length}
                    onCheckedChange={(checked) => {
                      const next = new Set(selected);
                      for (const id of visibleIds) {
                        if (checked) next.add(id);
                        else next.delete(id);
                      }
                      updateSelection(next);
                    }}
                  />
                </th>
              ) : null}
              {columns.map((column) => {
                const active = sort?.id === column.id ? sort.direction : undefined;
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={column.sortValue ? (active ?? "none") : undefined}
                    className={cn(
                      "h-10 px-4 text-caption-1-medium whitespace-nowrap text-muted-foreground",
                      column.align === "end" ? "text-end" : "text-start",
                      column.hideOnMobile && "hidden sm:table-cell",
                      column.className,
                    )}
                  >
                    {column.sortValue ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column.id)}
                        className={cn(
                          "-mx-1.5 inline-flex cursor-pointer items-center gap-1 rounded-sm px-1.5 py-1 hover:text-foreground",
                          active && "text-foreground",
                          column.align === "end" && "flex-row-reverse",
                        )}
                      >
                        {column.header}
                        <SortIcon direction={active} />
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="h-32 text-center text-body-2-regular text-muted-foreground"
                >
                  {empty}
                </td>
              </tr>
            ) : (
              visible.map((row) => {
                const id = getRowId(row);
                const picked = selected.has(id);
                return (
                  <tr
                    key={id}
                    data-selected={picked || undefined}
                    className="border-t border-border first:border-t-0 hover:bg-accent data-[selected]:bg-brand-subtle"
                  >
                    {selectable ? (
                      <td className="w-10 ps-4 pe-0">
                        <Checkbox
                          aria-label={`Select row ${id}`}
                          checked={picked}
                          onCheckedChange={(checked) => {
                            const next = new Set(selected);
                            if (checked) next.add(id);
                            else next.delete(id);
                            updateSelection(next);
                          }}
                        />
                      </td>
                    ) : null}
                    {columns.map((column) => (
                      <td
                        key={column.id}
                        className={cn(
                          "h-12 px-4 text-body-2-regular text-foreground",
                          column.align === "end" ? "text-end tabular-nums" : "text-start",
                          column.hideOnMobile && "hidden sm:table-cell",
                          column.className,
                        )}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {pageSize && sorted.length > pageSize ? (
        <div className="flex items-center justify-between gap-3">
          <p className="text-caption-1-regular tabular-nums text-muted-foreground">
            {current * pageSize + 1}–{Math.min(sorted.length, (current + 1) * pageSize)} of{" "}
            {sorted.length}
          </p>
          <div className="flex gap-1">
            <PageButton
              label="Previous page"
              disabled={current === 0}
              onClick={() => setPage(current - 1)}
            />
            <PageButton
              label="Next page"
              next
              disabled={current >= pageCount - 1}
              onClick={() => setPage(current + 1)}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SortIcon({ direction }: { direction: "ascending" | "descending" | undefined }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden className="size-3">
      <path
        d="M3.5 4.75 6 2.25l2.5 2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        className={direction === "descending" ? "opacity-30" : direction ? "" : "opacity-40"}
      />
      <path
        d="M3.5 7.25 6 9.75l2.5-2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        className={direction === "ascending" ? "opacity-30" : direction ? "" : "opacity-40"}
      />
    </svg>
  );
}

function PageButton({
  label,
  next,
  disabled,
  onClick,
}: {
  label: string;
  next?: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 cursor-pointer place-items-center rounded-md border border-button-secondary bg-button-secondary text-muted-foreground hover:border-control-border-hover/60 active:border-control-border-active/40 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
    >
      <svg viewBox="0 0 16 16" aria-hidden className={cn("size-4", next && "rotate-180")}>
        <path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </button>
  );
}
