"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import {
  ArrowDownToLine,
  ArrowLeftToLine,
  ArrowRightToLine,
  ArrowUpToLine,
  ChevronUp,
  Ellipsis,
  GripVertical,
  Trash2,
} from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode, UIEvent } from "react";

import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";
import { Checkbox } from "../checkbox/checkbox";
import { Dropdown, DropdownContent, DropdownItem, DropdownSeparator } from "../dropdown/dropdown";
import { Skeleton } from "../skeleton/skeleton";

export type TableSortDirection = "ascending" | "descending";

export interface TableSort {
  /** `key` of the column the rows are sorted by. */
  key: string;
  direction: TableSortDirection;
}

export type TableInsertPosition = "before" | "after";

export interface TableColumn<Row> {
  /** Stable key. Also the property read for the cell and the sort when `cell` or `sortValue` is not given. */
  key: string;
  /** Header content. A string also names the column in labels and announcements. */
  header: ReactNode;
  /** Renders the cell. Falls back to `row[key]`. */
  cell?: (row: Row) => ReactNode;
  /** Clicking the header cycles ascending, descending, then the original order. */
  sortable?: boolean;
  /** The value sorted on. Falls back to `row[key]`. */
  sortValue?: (row: Row) => string | number;
  /** Numbers and money align to the end, so their digits line up. */
  align?: "start" | "center" | "end";
  /** A CSS width: `"160px"`, `"12rem"` or `"20%"`. Omit to share what is left. */
  width?: string;
  /** Renders the cell as a text input that reports through `onCellEdit`. Ignored when `cell` is set. */
  editable?: boolean;
}

export interface TableProps<Row> {
  /** One object per row. */
  rows: readonly Row[];
  /** Column definitions, in their initial order. */
  columns: readonly TableColumn<Row>[];
  /** A stable id per row, so selection survives sorting, inserting and deleting. */
  getRowId: (row: Row, index: number) => string;
  /** Accessible name for the table. */
  label: string;
  /** Adds a checkbox column with select-all in the header. */
  selectable?: boolean;
  /** Selected row ids, for controlled use. */
  selectedRowIds?: readonly string[];
  /** Row ids selected at first, when uncontrolled. */
  defaultSelectedRowIds?: readonly string[];
  onSelectionChange?: (ids: string[]) => void;
  /** The active sort, or `null` for none, for controlled use. */
  sort?: TableSort | null;
  /** The sort at first, when uncontrolled. */
  defaultSort?: TableSort | null;
  onSortChange?: (sort: TableSort | null) => void;
  /** Drag a header's edge, or focus it and press the arrow keys, to resize the column. */
  resizable?: boolean;
  /** The narrowest a column can be resized to, in px. */
  minColumnWidth?: number;
  /** Called with the column key and its new width in px. */
  onColumnResize?: (key: string, width: number) => void;
  /** Drag a header's grip, or focus it and press the arrow keys, to move the column. */
  reorderable?: boolean;
  /** Called with every column key in the new order. */
  onColumnOrderChange?: (keys: string[]) => void;
  /** Called as an `editable` cell is typed in. Update `rows` with the value. */
  onCellEdit?: (rowId: string, columnKey: string, value: string) => void;
  /** Turns headers that are strings and not sortable into inputs that rename the column. */
  onColumnRename?: (columnKey: string, value: string) => void;
  /**
   * Adds Insert above and below to a menu on each row. Called with the row the
   * menu belongs to, because its position on screen follows the sort.
   */
  onInsertRow?: (rowId: string, position: TableInsertPosition) => void;
  /** Adds Delete to the row menu. */
  onDeleteRow?: (rowId: string) => void;
  /**
   * Adds Insert before and after to a menu on each header. Called with the
   * column the menu belongs to; the new column is placed beside it.
   */
  onInsertColumn?: (columnKey: string, position: TableInsertPosition) => void;
  /** Adds Delete to the header menu. */
  onDeleteColumn?: (columnKey: string) => void;
  /** Every row's height in px. Fixed, because that is what lets the body render only the rows in view. */
  rowHeight?: number;
  /** The tallest the viewport grows, in px, before it scrolls. */
  height?: number;
  /** Rows rendered beyond each edge of the viewport. */
  overscan?: number;
  /** Fires when the viewport nears the bottom: load the next page. Stop passing it when there is none. */
  onEndReached?: () => void;
  /** A page is loading: skeleton rows show, and `onEndReached` waits. */
  loading?: boolean;
  /** Skeleton rows shown under the data while the next page loads. */
  skeletonRows?: number;
  /** Shown in place of rows when there are none. */
  empty?: ReactNode;
  className?: string;
}

const CHECKBOX_WIDTH = 48;
const ACTIONS_WIDTH = 44;
/** A column of bare inputs has no text to fall back on, so it gets a usable floor. */
const INPUT_COLUMN_WIDTH = 120;

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

/**
 * A grid for data people work in rather than read: thousands of rows, columns
 * they resize and rearrange, cells they type into, rows and columns they add and
 * remove.
 *
 * Only the rows in view are rendered — every row is `rowHeight` tall, so where
 * the viewport is says exactly which rows to draw, with spacer rows standing in
 * for the rest. `aria-rowcount` and `aria-rowindex` tell assistive technology
 * how big the table really is.
 *
 * Every gesture has a keyboard twin: the column grip and the column edge both
 * answer the arrow keys, and the row and column menus are Base UI menus. The
 * table owns layout, not data — edits, inserts and deletes are reported, and
 * the rows you pass back are what it shows.
 */
export function Table<Row>({
  rows,
  columns,
  getRowId,
  label,
  selectable = false,
  selectedRowIds,
  defaultSelectedRowIds,
  onSelectionChange,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  resizable = false,
  minColumnWidth = 64,
  onColumnResize,
  reorderable = false,
  onColumnOrderChange,
  onCellEdit,
  onColumnRename,
  onInsertRow,
  onDeleteRow,
  onInsertColumn,
  onDeleteColumn,
  rowHeight = 44,
  height = 440,
  overscan = 8,
  onEndReached,
  loading = false,
  skeletonRows = 3,
  empty = "No rows.",
  className,
}: TableProps<Row>) {
  const instructionsId = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const headerCells = useRef(new Map<string, HTMLTableCellElement>());
  const [announcement, setAnnouncement] = useState("");

  // Columns -----------------------------------------------------------------

  const [order, setOrder] = useState<string[]>(() => columns.map((column) => column.key));
  // The header a column was inserted from, so the new one lands beside it even
  // after the person has rearranged the columns away from the array's order.
  const [insertedFrom, setInsertedFrom] = useState<Anchor | null>(null);
  const ordered = useMemo(
    () => arrange(columns, order, insertedFrom),
    [columns, order, insertedFrom],
  );
  const orderedKeys = ordered.map((column) => column.key);
  if (
    orderedKeys.length !== order.length ||
    orderedKeys.some((key, index) => key !== order[index])
  ) {
    // Columns were added or removed: keep where they landed, and the anchor is spent.
    setOrder(orderedKeys);
    setInsertedFrom(null);
  }

  function moveColumn(key: string, to: number) {
    const keys = ordered.map((column) => column.key);
    const from = keys.indexOf(key);
    if (from === -1 || to < 0 || to >= keys.length || to === from) return;
    keys.splice(from, 1);
    keys.splice(to, 0, key);
    setOrder(keys);
    onColumnOrderChange?.(keys);
    const column = ordered[from];
    if (column) {
      setAnnouncement(`Moved ${columnName(column)} to position ${to + 1} of ${keys.length}.`);
    }
  }

  const [drag, setDrag] = useState<{ key: string; slot: number | null } | null>(null);

  function slotAt(clientX: number, rtl: boolean) {
    for (let index = 0; index < ordered.length; index++) {
      const column = ordered[index];
      const rect = column && headerCells.current.get(column.key)?.getBoundingClientRect();
      if (!rect) continue;
      const middle = rect.left + rect.width / 2;
      if (rtl ? clientX > middle : clientX < middle) return index;
    }
    return ordered.length;
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (drag && drag.slot !== null) {
      const from = ordered.findIndex((column) => column.key === drag.key);
      // A slot is a gap between columns; the column leaving its own place shifts
      // every gap after it one to the left.
      moveColumn(drag.key, drag.slot > from ? drag.slot - 1 : drag.slot);
    }
    setDrag(null);
  }

  const [widths, setWidths] = useState<Record<string, number>>({});
  const resizing = useRef<{ key: string; startX: number; startWidth: number; sign: number } | null>(
    null,
  );

  // Pin every column to the width it has now, so resizing one moves only the
  // spare space at the end and never the columns beside it.
  function freezeWidths() {
    const snapshot = { ...widths };
    for (const column of ordered) {
      if (snapshot[column.key] === undefined) {
        const measured = headerCells.current.get(column.key)?.getBoundingClientRect().width;
        snapshot[column.key] = measured ? Math.round(measured) : minColumnWidth;
      }
    }
    return snapshot;
  }

  function resizeTo(snapshot: Record<string, number>, key: string, width: number) {
    const next = Math.max(minColumnWidth, Math.round(width));
    setWidths({ ...snapshot, [key]: next });
    return next;
  }

  // Sort --------------------------------------------------------------------

  const [ownSort, setOwnSort] = useState<TableSort | null>(defaultSort);
  const sort = sortProp !== undefined ? sortProp : ownSort;

  function toggleSort(column: TableColumn<Row>) {
    const next: TableSort | null =
      sort?.key !== column.key
        ? { key: column.key, direction: "ascending" }
        : sort.direction === "ascending"
          ? { key: column.key, direction: "descending" }
          : null;
    if (sortProp === undefined) setOwnSort(next);
    onSortChange?.(next);
    setAnnouncement(
      next ? `Sorted by ${columnName(column)}, ${next.direction}.` : "Original order restored.",
    );
  }

  const entries = useMemo(
    () => rows.map((row, index) => ({ row, id: getRowId(row, index) })),
    [rows, getRowId],
  );

  const sorted = useMemo(() => {
    const column = sort && columns.find((entry) => entry.key === sort.key);
    if (!sort || !column) return entries;
    const factor = sort.direction === "ascending" ? 1 : -1;
    return entries.toSorted((a, b) => {
      const left = readSortValue(a.row, column);
      const right = readSortValue(b.row, column);
      return (
        factor *
        (typeof left === "number" && typeof right === "number"
          ? left - right
          : collator.compare(String(left), String(right)))
      );
    });
  }, [entries, sort, columns]);

  // Selection ---------------------------------------------------------------

  const [ownSelected, setOwnSelected] = useState<ReadonlySet<string>>(
    () => new Set(defaultSelectedRowIds),
  );
  const selected = useMemo(
    () => (selectedRowIds !== undefined ? new Set(selectedRowIds) : ownSelected),
    [selectedRowIds, ownSelected],
  );

  function commitSelection(next: Set<string>) {
    if (selectedRowIds === undefined) setOwnSelected(next);
    onSelectionChange?.([...next]);
  }

  const picked = sorted.filter((entry) => selected.has(entry.id)).length;
  const allPicked = sorted.length > 0 && picked === sorted.length;

  // The window --------------------------------------------------------------

  // The first row in view, not the scroll offset: it changes once per row
  // scrolled rather than once per pixel, and it is all the window depends on.
  const [firstRow, setFirstRow] = useState(0);

  function rangeAt(first: number) {
    const start = Math.max(0, first - overscan);
    const end = Math.min(sorted.length, first + Math.ceil(height / rowHeight) + 1 + overscan);
    return [start, end] as const;
  }

  const [start, end] = rangeAt(firstRow);
  const visible = sorted.slice(start, end);

  const endReached = useRef(false);
  const onEndReachedRef = useRef(onEndReached);
  useEffect(() => {
    onEndReachedRef.current = onEndReached;
  });

  function nearEnd(element: HTMLElement) {
    return element.scrollHeight - element.scrollTop - element.clientHeight < rowHeight * 4;
  }

  // Re-armed whenever a load finishes or the rows change, and checked straight
  // away: a first page shorter than the viewport never scrolls, so it would
  // otherwise never ask for the second.
  useEffect(() => {
    if (loading) return;
    endReached.current = false;
    const element = scroller.current;
    if (!element || !onEndReachedRef.current) return;
    if (element.scrollHeight - element.scrollTop - element.clientHeight < rowHeight * 4) {
      endReached.current = true;
      onEndReachedRef.current();
    }
  }, [loading, sorted.length, rowHeight]);

  function onScroll(event: UIEvent<HTMLDivElement>) {
    const element = event.currentTarget;
    // A focused cell about to scroll out of the window would unmount and drop
    // focus on the page; hand it to the viewport, which still scrolls by key.
    const active = document.activeElement;
    const first = Math.floor(element.scrollTop / rowHeight);
    const row =
      active instanceof HTMLElement ? active.closest<HTMLElement>("tr[data-index]") : null;
    if (row && element.contains(row)) {
      const [nextStart, nextEnd] = rangeAt(first);
      const index = Number(row.dataset.index);
      if (index < nextStart || index >= nextEnd) element.focus({ preventScroll: true });
    }
    setFirstRow(first);
    if (onEndReached && !loading && !endReached.current && nearEnd(element)) {
      endReached.current = true;
      onEndReached();
    }
  }

  // Layout ------------------------------------------------------------------

  const hasRowMenu = Boolean(onInsertRow || onDeleteRow);
  const hasColumnMenu = Boolean(onInsertColumn || onDeleteColumn);
  const extras = (selectable ? CHECKBOX_WIDTH : 0) + (hasRowMenu ? ACTIONS_WIDTH : 0);
  const absolute = ordered.map((column) => widths[column.key] ?? pixels(column.width));
  // Once every column has a width in px, the table is exactly that wide and a
  // trailing filler column takes any room left; until then the columns share it.
  const fixed = absolute.every((width) => width !== null);
  const total =
    extras +
    absolute.reduce<number>(
      (sum, width, index) =>
        sum +
        (width ??
          (isInputColumn(ordered[index], Boolean(onColumnRename))
            ? Math.max(minColumnWidth, INPUT_COLUMN_WIDTH)
            : minColumnWidth)),
      0,
    );
  const tableStyle: CSSProperties = fixed
    ? { tableLayout: "fixed", width: total, minWidth: "100%" }
    : { tableLayout: "fixed", width: "100%", minWidth: total };
  const span = ordered.length + (selectable ? 1 : 0) + 1 + (hasRowMenu ? 1 : 0);

  // Deleting the row a menu belongs to removes its trigger, which is where Base
  // UI would return focus; send it to the viewport instead.
  const focusViewport = useRef(false);
  function finalFocus() {
    if (!focusViewport.current) return true;
    focusViewport.current = false;
    return scroller.current;
  }
  // The menu usually unmounts with its row before it can return focus at all,
  // so check once the deletion has rendered too.
  function keepFocusAfterDelete() {
    focusViewport.current = true;
    setTimeout(() => {
      const active = document.activeElement;
      if (!active || active === document.body || !active.isConnected) {
        // Focus was dropped, so the menu is gone and will never spend the flag.
        focusViewport.current = false;
        scroller.current?.focus({ preventScroll: true });
      }
    }, 0);
  }

  const instructions = [
    reorderable && "Focus a column's grip and press the left or right arrow key to move it.",
    resizable && "Focus a column's edge and press the left or right arrow key to resize it.",
  ].filter(Boolean);

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-slot="table"
        className={cn("overflow-hidden rounded-xl border border-border bg-card", className)}
      >
        <div
          ref={scroller}
          role="region"
          aria-label={label}
          aria-describedby={instructions.length > 0 ? instructionsId : undefined}
          // A scrolling region has to be reachable by keyboard, or its rows are not.
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          onScroll={onScroll}
          className="overflow-auto outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          style={{ maxHeight: height }}
        >
          <table
            aria-label={label}
            aria-rowcount={sorted.length + 1}
            aria-busy={loading || undefined}
            className="border-separate border-spacing-0 text-start"
            style={tableStyle}
          >
            <colgroup>
              {selectable ? <col style={{ width: CHECKBOX_WIDTH }} /> : null}
              {ordered.map((column, index) => {
                const width = absolute[index];
                const css = width !== null && width !== undefined ? `${width}px` : column.width;
                return <col key={column.key} style={css ? { width: css } : undefined} />;
              })}
              <col style={fixed ? undefined : { width: 0 }} />
              {hasRowMenu ? <col style={{ width: ACTIONS_WIDTH }} /> : null}
            </colgroup>

            <thead>
              <tr aria-rowindex={1} style={{ height: rowHeight }}>
                {selectable ? (
                  <th scope="col" className={cn(HEAD, "px-0")}>
                    <div className="flex items-center justify-center">
                      <Checkbox
                        aria-label="Select all rows"
                        checked={allPicked}
                        indeterminate={picked > 0 && !allPicked}
                        onCheckedChange={(checked) => {
                          const next = new Set(selected);
                          for (const entry of sorted) {
                            if (checked) next.add(entry.id);
                            else next.delete(entry.id);
                          }
                          commitSelection(next);
                        }}
                      />
                    </div>
                  </th>
                ) : null}
                {ordered.map((column, index) => {
                  const name = columnName(column);
                  const direction = sort?.key === column.key ? sort.direction : undefined;
                  const dragging = drag?.key === column.key;
                  const renamable =
                    Boolean(onColumnRename) &&
                    !column.sortable &&
                    typeof column.header === "string";
                  return (
                    <th
                      key={column.key}
                      ref={(element) => {
                        if (element) headerCells.current.set(column.key, element);
                        else headerCells.current.delete(column.key);
                      }}
                      scope="col"
                      aria-sort={column.sortable ? (direction ?? "none") : undefined}
                      data-drop={
                        drag?.slot === index
                          ? "start"
                          : drag?.slot === ordered.length && index === ordered.length - 1
                            ? "end"
                            : undefined
                      }
                      className={cn(
                        HEAD,
                        "group/column p-0",
                        "data-[drop=start]:before:absolute data-[drop=start]:before:inset-y-1.5 data-[drop=start]:before:start-0 data-[drop=start]:before:w-0.5 data-[drop=start]:before:rounded-full data-[drop=start]:before:bg-primary",
                        "data-[drop=end]:after:absolute data-[drop=end]:after:inset-y-1.5 data-[drop=end]:after:end-0 data-[drop=end]:after:w-0.5 data-[drop=end]:after:rounded-full data-[drop=end]:after:bg-primary",
                      )}
                    >
                      <motion.div
                        className="relative flex h-full items-center"
                        animate={{ scale: dragging ? 1.03 : 1, opacity: dragging ? 0.55 : 1 }}
                        transition={spring.snappy}
                      >
                        {column.sortable ? (
                          <button
                            type="button"
                            onClick={() => toggleSort(column)}
                            className={cn(
                              "flex h-full min-w-0 flex-1 cursor-pointer items-center gap-1 px-4 hover:text-foreground",
                              justify(column.align),
                              direction && "text-foreground",
                              column.align === "end" && "flex-row-reverse",
                            )}
                          >
                            <span className="truncate">{column.header}</span>
                            <ChevronUp
                              aria-hidden
                              className={cn(
                                "size-3.5 shrink-0 transition-transform duration-fast ease-standard motion-reduce:transition-none",
                                direction === "descending" && "rotate-180",
                                !direction && "opacity-40",
                              )}
                            />
                          </button>
                        ) : renamable ? (
                          <input
                            value={column.header as string}
                            aria-label={`Rename ${name}`}
                            size={1}
                            onChange={(event) => onColumnRename?.(column.key, event.target.value)}
                            className={cn(
                              "h-full min-w-0 flex-1 bg-transparent px-4 text-caption-1-medium text-muted-foreground outline-none",
                              "hover:text-foreground focus:bg-muted focus:text-foreground",
                              textAlign(column.align),
                            )}
                          />
                        ) : (
                          <span
                            className={cn("min-w-0 flex-1 truncate px-4", textAlign(column.align))}
                          >
                            {column.header}
                          </span>
                        )}

                        {reorderable || hasColumnMenu ? (
                          // Overlaid rather than inline, so a hidden control never
                          // pushes the header off the line its cells sit on.
                          <div
                            className={cn(
                              REVEAL,
                              "group-hover/column:pointer-events-auto group-hover/column:opacity-100",
                              "group-focus-within/column:pointer-events-auto group-focus-within/column:opacity-100",
                              dragging && "pointer-events-auto opacity-100",
                              "absolute inset-y-0 flex items-center gap-0.5 bg-card",
                              // An end-aligned header's label sits at the end, so its controls take the start.
                              column.align === "end" ? "start-1.5 pe-1" : "end-1.5 ps-1",
                            )}
                          >
                            {reorderable ? (
                              <button
                                type="button"
                                aria-label={`Move ${name}, position ${index + 1} of ${ordered.length}`}
                                onPointerDown={(event) => {
                                  event.preventDefault();
                                  event.currentTarget.setPointerCapture(event.pointerId);
                                  setDrag({ key: column.key, slot: null });
                                }}
                                onPointerMove={(event) => {
                                  if (!dragging) return;
                                  const slot = slotAt(event.clientX, isRtl(event.currentTarget));
                                  if (slot !== drag?.slot) setDrag({ key: column.key, slot });
                                }}
                                onPointerUp={endDrag}
                                onPointerCancel={endDrag}
                                onKeyDown={(event) => {
                                  const step = arrowStep(event);
                                  if (!step) return;
                                  event.preventDefault();
                                  moveColumn(column.key, index + step);
                                  // The header re-renders in its new place; keep the grip focused through it.
                                  const key = column.key;
                                  requestAnimationFrame(() =>
                                    headerCells.current
                                      .get(key)
                                      ?.querySelector<HTMLElement>("[data-grip]")
                                      ?.focus(),
                                  );
                                }}
                                data-grip=""
                                className={cn(
                                  ICON_BUTTON,
                                  "cursor-grab touch-none active:cursor-grabbing",
                                )}
                              >
                                <GripVertical aria-hidden className="size-3.5" />
                              </button>
                            ) : null}
                            {hasColumnMenu ? (
                              <Dropdown>
                                <MenuPrimitive.Trigger
                                  aria-label={`${name} options`}
                                  className={ICON_BUTTON}
                                >
                                  <Ellipsis aria-hidden className="size-4" />
                                </MenuPrimitive.Trigger>
                                <DropdownContent align="end" finalFocus={finalFocus}>
                                  {onInsertColumn ? (
                                    <>
                                      <DropdownItem
                                        onClick={() => {
                                          setInsertedFrom({ key: column.key, position: "before" });
                                          onInsertColumn(column.key, "before");
                                          setAnnouncement(`Inserted a column before ${name}.`);
                                        }}
                                      >
                                        <ArrowLeftToLine
                                          aria-hidden
                                          className="size-4 rtl:rotate-180"
                                        />
                                        Insert column before
                                      </DropdownItem>
                                      <DropdownItem
                                        onClick={() => {
                                          setInsertedFrom({ key: column.key, position: "after" });
                                          onInsertColumn(column.key, "after");
                                          setAnnouncement(`Inserted a column after ${name}.`);
                                        }}
                                      >
                                        <ArrowRightToLine
                                          aria-hidden
                                          className="size-4 rtl:rotate-180"
                                        />
                                        Insert column after
                                      </DropdownItem>
                                    </>
                                  ) : null}
                                  {onInsertColumn && onDeleteColumn ? <DropdownSeparator /> : null}
                                  {onDeleteColumn ? (
                                    <DropdownItem
                                      destructive
                                      onClick={() => {
                                        keepFocusAfterDelete();
                                        onDeleteColumn(column.key);
                                        setAnnouncement(`Deleted ${name}.`);
                                      }}
                                    >
                                      <Trash2 aria-hidden className="size-4" />
                                      Delete column
                                    </DropdownItem>
                                  ) : null}
                                </DropdownContent>
                              </Dropdown>
                            ) : null}
                          </div>
                        ) : null}
                      </motion.div>

                      {resizable ? (
                        <div
                          role="separator"
                          aria-orientation="vertical"
                          aria-label={`Resize ${name}`}
                          aria-valuemin={minColumnWidth}
                          aria-valuenow={absolute[index] ?? undefined}
                          tabIndex={0}
                          onPointerDown={(event) => {
                            event.preventDefault();
                            const snapshot = freezeWidths();
                            setWidths(snapshot);
                            resizing.current = {
                              key: column.key,
                              startX: event.clientX,
                              startWidth: snapshot[column.key] ?? minColumnWidth,
                              sign: isRtl(event.currentTarget) ? -1 : 1,
                            };
                            event.currentTarget.setPointerCapture(event.pointerId);
                          }}
                          onPointerMove={(event) => {
                            const state = resizing.current;
                            if (!state) return;
                            resizeTo(
                              widths,
                              state.key,
                              state.startWidth + state.sign * (event.clientX - state.startX),
                            );
                          }}
                          onPointerUp={(event) => {
                            const state = resizing.current;
                            resizing.current = null;
                            event.currentTarget.releasePointerCapture(event.pointerId);
                            if (state)
                              onColumnResize?.(state.key, widths[state.key] ?? state.startWidth);
                          }}
                          onPointerCancel={() => {
                            resizing.current = null;
                          }}
                          onKeyDown={(event) => {
                            const step = arrowStep(event);
                            if (!step) return;
                            event.preventDefault();
                            const snapshot = freezeWidths();
                            const width = resizeTo(
                              snapshot,
                              column.key,
                              (snapshot[column.key] ?? minColumnWidth) +
                                step * (event.shiftKey ? 32 : 8),
                            );
                            onColumnResize?.(column.key, width);
                          }}
                          className={cn(
                            // Inside its own cell: the next header paints over anything that overhangs.
                            "absolute inset-y-0 end-0 z-10 w-2 cursor-col-resize touch-none outline-none",
                            "after:absolute after:inset-y-2 after:end-0 after:w-px after:rounded-full",
                            "hover:after:bg-primary focus-visible:after:w-0.5 focus-visible:after:bg-primary active:after:bg-primary",
                          )}
                        />
                      ) : null}
                    </th>
                  );
                })}
                <th aria-hidden className={HEAD} />
                {hasRowMenu ? (
                  <th scope="col" className={HEAD}>
                    <span className="sr-only">Row actions</span>
                  </th>
                ) : null}
              </tr>
            </thead>

            <tbody>
              {sorted.length === 0 && !loading ? (
                <tr>
                  <td
                    colSpan={span}
                    className="h-32 text-center text-body-2-regular text-muted-foreground"
                  >
                    {empty}
                  </td>
                </tr>
              ) : null}

              {start > 0 ? (
                <tr aria-hidden style={{ height: start * rowHeight }}>
                  <td aria-hidden colSpan={span} />
                </tr>
              ) : null}

              {visible.map((entry, offset) => {
                const index = start + offset;
                const isPicked = selected.has(entry.id);
                return (
                  <tr
                    key={entry.id}
                    aria-rowindex={index + 2}
                    data-index={index}
                    data-selected={isPicked || undefined}
                    style={{ height: rowHeight }}
                    className="group/row hover:bg-accent data-[selected]:bg-brand-subtle"
                  >
                    {selectable ? (
                      <td className={cn(CELL, "px-0")}>
                        <div className="flex items-center justify-center">
                          <Checkbox
                            aria-label={`Select row ${index + 1}`}
                            checked={isPicked}
                            onCheckedChange={(checked) => {
                              const next = new Set(selected);
                              if (checked) next.add(entry.id);
                              else next.delete(entry.id);
                              commitSelection(next);
                            }}
                          />
                        </div>
                      </td>
                    ) : null}
                    {ordered.map((column) => (
                      <td
                        key={column.key}
                        className={cn(
                          CELL,
                          "truncate px-4",
                          textAlign(column.align),
                          column.align === "end" && "tabular-nums",
                        )}
                      >
                        {!column.cell && column.editable ? (
                          <input
                            value={String(readCell(entry.row, column.key) ?? "")}
                            aria-label={`${columnName(column)}, row ${index + 1}`}
                            placeholder="Empty"
                            size={1}
                            onChange={(event) =>
                              onCellEdit?.(entry.id, column.key, event.target.value)
                            }
                            className={cn(
                              "-mx-2 h-8 w-[calc(100%+1rem)] min-w-0 rounded-md bg-transparent px-2 text-body-2-regular text-foreground outline-none placeholder:text-text-disabled",
                              "hover:bg-muted focus:bg-card focus:outline-2 focus:-outline-offset-2 focus:outline-ring",
                              textAlign(column.align),
                            )}
                          />
                        ) : column.cell ? (
                          column.cell(entry.row)
                        ) : (
                          (readCell(entry.row, column.key) as ReactNode)
                        )}
                      </td>
                    ))}
                    <td aria-hidden className={CELL} />
                    {hasRowMenu ? (
                      <td className={cn(CELL, "px-0 text-center")}>
                        <Dropdown>
                          <MenuPrimitive.Trigger
                            aria-label={`Row ${index + 1} options`}
                            className={cn(
                              ICON_BUTTON,
                              REVEAL,
                              "group-hover/row:pointer-events-auto group-hover/row:opacity-100",
                              "focus-visible:pointer-events-auto focus-visible:opacity-100",
                              "data-[popup-open]:pointer-events-auto data-[popup-open]:opacity-100",
                            )}
                          >
                            <Ellipsis aria-hidden className="size-4 rotate-90" />
                          </MenuPrimitive.Trigger>
                          <DropdownContent align="end" finalFocus={finalFocus}>
                            {onInsertRow ? (
                              <>
                                <DropdownItem
                                  onClick={() => {
                                    onInsertRow(entry.id, "before");
                                    setAnnouncement(`Inserted a row above row ${index + 1}.`);
                                  }}
                                >
                                  <ArrowUpToLine aria-hidden className="size-4" />
                                  Insert row above
                                </DropdownItem>
                                <DropdownItem
                                  onClick={() => {
                                    onInsertRow(entry.id, "after");
                                    setAnnouncement(`Inserted a row below row ${index + 1}.`);
                                  }}
                                >
                                  <ArrowDownToLine aria-hidden className="size-4" />
                                  Insert row below
                                </DropdownItem>
                              </>
                            ) : null}
                            {onInsertRow && onDeleteRow ? <DropdownSeparator /> : null}
                            {onDeleteRow ? (
                              <DropdownItem
                                destructive
                                onClick={() => {
                                  keepFocusAfterDelete();
                                  onDeleteRow(entry.id);
                                  setAnnouncement(`Deleted row ${index + 1}.`);
                                }}
                              >
                                <Trash2 aria-hidden className="size-4" />
                                Delete row
                              </DropdownItem>
                            ) : null}
                          </DropdownContent>
                        </Dropdown>
                      </td>
                    ) : null}
                  </tr>
                );
              })}

              {end < sorted.length ? (
                <tr aria-hidden style={{ height: (sorted.length - end) * rowHeight }}>
                  <td aria-hidden colSpan={span} />
                </tr>
              ) : null}

              {loading
                ? Array.from(
                    { length: sorted.length === 0 ? Math.ceil(height / rowHeight) : skeletonRows },
                    (_, row) => (
                      <tr key={`skeleton-${row}`} aria-hidden style={{ height: rowHeight }}>
                        {selectable ? <td aria-hidden className={CELL} /> : null}
                        {ordered.map((column) => (
                          <td key={column.key} className={cn(CELL, "px-4")}>
                            <Skeleton
                              className={cn(
                                "h-3 rounded-full",
                                column.align === "end" ? "ms-auto w-12" : "w-2/3",
                              )}
                            />
                          </td>
                        ))}
                        <td aria-hidden className={CELL} />
                        {hasRowMenu ? <td aria-hidden className={CELL} /> : null}
                      </tr>
                    ),
                  )
                : null}
            </tbody>
          </table>
        </div>
        {instructions.length > 0 ? (
          <p id={instructionsId} className="sr-only">
            {instructions.join(" ")}
          </p>
        ) : null}
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </MotionConfig>
  );
}

// Hairlines are inset shadows, not borders: a border would add a pixel to every
// row and the spacer rows, which assume exactly `rowHeight`, would drift.
const HEAD =
  "sticky top-0 z-20 bg-card text-caption-1-medium whitespace-nowrap text-muted-foreground shadow-[inset_0_-1px_0_var(--border)]";
const CELL = "text-body-2-regular text-foreground shadow-[inset_0_-1px_0_var(--border)]";
const ICON_BUTTON =
  "grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[popup-open]:bg-muted data-[popup-open]:text-foreground";
// Revealed on hover or focus, and always shown where there is no hover to reveal it.
const REVEAL =
  "pointer-events-none opacity-0 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100";

type Anchor = { key: string; position: TableInsertPosition };

/**
 * The order the person arranged, with any new column slotted in: beside the
 * header it was inserted from, or else after its neighbour in `columns`.
 */
function arrange<Row>(
  columns: readonly TableColumn<Row>[],
  order: readonly string[],
  anchor: Anchor | null,
) {
  const byKey = new Map(columns.map((column) => [column.key, column]));
  const keys = order.filter((key) => byKey.has(key));
  let anchorUsed = false;
  columns.forEach((column, index) => {
    if (keys.includes(column.key)) return;
    const from = anchor && !anchorUsed ? keys.indexOf(anchor.key) : -1;
    if (anchor && from !== -1) {
      anchorUsed = true;
      keys.splice(from + (anchor.position === "after" ? 1 : 0), 0, column.key);
      return;
    }
    const before = columns[index - 1];
    const at = before ? keys.indexOf(before.key) + 1 : 0;
    keys.splice(at === 0 && before ? keys.length : at, 0, column.key);
  });
  return keys.flatMap((key) => byKey.get(key) ?? []);
}

/** A declared width in px, or null for a share of what is left (`%`, `fr`, nothing). */
function pixels(width: string | undefined) {
  if (!width) return null;
  const value = Number.parseFloat(width);
  if (!Number.isFinite(value)) return null;
  if (width.endsWith("px")) return value;
  // Measured against the 16px root Tailwind's rem scale assumes.
  if (width.endsWith("rem")) return value * 16;
  return null;
}

function isInputColumn<Row>(column: TableColumn<Row> | undefined, renaming: boolean) {
  if (!column) return false;
  return (renaming && !column.sortable) || (!column.cell && Boolean(column.editable));
}

function columnName<Row>(column: TableColumn<Row>) {
  return `${typeof column.header === "string" ? column.header : column.key} column`;
}

function readCell<Row>(row: Row, key: string): unknown {
  return (row as Record<string, unknown>)[key];
}

function readSortValue<Row>(row: Row, column: TableColumn<Row>): string | number {
  if (column.sortValue) return column.sortValue(row);
  const value = readCell(row, column.key);
  return typeof value === "number" ? value : String(value ?? "");
}

/** -1 or 1 for the arrow keys, flipped in a right-to-left layout so "toward the end" stays one key. */
function arrowStep(event: KeyboardEvent<HTMLElement>) {
  const sign = isRtl(event.currentTarget) ? -1 : 1;
  if (event.key === "ArrowRight") return sign;
  if (event.key === "ArrowLeft") return -sign;
  return 0;
}

function isRtl(element: Element) {
  return getComputedStyle(element).direction === "rtl";
}

function justify(align: TableColumn<unknown>["align"]) {
  // End-aligned sort buttons are `flex-row-reverse`, so their start is the cell's end.
  return align === "center" ? "justify-center" : "justify-start";
}

function textAlign(align: TableColumn<unknown>["align"]) {
  if (align === "end") return "text-end";
  if (align === "center") return "text-center";
  return "text-start";
}
