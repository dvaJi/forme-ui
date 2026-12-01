"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  useCommandState,
} from "cmdk";
import { Search, X } from "lucide-react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import type { ComponentProps, KeyboardEvent as ReactKeyboardEvent, ReactNode, Ref } from "react";
import { Children, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import { cn } from "../../lib/cn";
import { duration, ease } from "../../lib/motion";
import { KbdGroup } from "../kbd/kbd";

type Range = [start: number, end: number];

// The selection tint follows the arrow keys; short enough that it never trails
// a held key.
const HIGHLIGHT = { duration: duration.fast, ease: ease.standard } as const;

const WORD_CHARACTER = /[\p{L}\p{N}]/u;

/** The first index where `word` starts a word of `text`, or -1. */
function wordStart(text: string, word: string) {
  for (let at = text.indexOf(word); at !== -1; at = text.indexOf(word, at + 1)) {
    if (at === 0 || !WORD_CHARACTER.test(text.charAt(at - 1))) return at;
  }
  return -1;
}

/**
 * Letters typed in order, starting at a word, within a short span: "dup pr"
 * finds "Duplicate project", "shpr" finds "Share project".
 */
function subsequence(text: string, word: string): Range[] | null {
  if (word.length < 2) return null;

  for (
    let start = text.indexOf(word.charAt(0));
    start !== -1;
    start = text.indexOf(word.charAt(0), start + 1)
  ) {
    if (start > 0 && WORD_CHARACTER.test(text.charAt(start - 1))) continue;

    const ranges: Range[] = [[start, start + 1]];
    let at = start;

    for (let i = 1; i < word.length && at !== -1; i++) {
      at = text.indexOf(word.charAt(i), at + 1);
      if (at === -1) break;

      const last = ranges[ranges.length - 1];
      if (last && last[1] === at) last[1] = at + 1;
      else ranges.push([at, at + 1]);
    }

    if (at !== -1 && at - start < word.length * 3) return ranges;
  }

  return null;
}

/**
 * Scores one search word. The label counts most and a prefix ranks first;
 * keywords (and the description an item folds into them) match only at a word
 * start, so a query like "test" never pulls in "latest" through a keyword.
 */
function scoreWord(label: string, word: string, keywords?: readonly string[]) {
  const at = wordStart(label, word);
  if (at === 0) return 100;
  if (at > 0) return 80;

  if (word.length >= 3) {
    const inside = label.indexOf(word);
    if (inside > 0) return 50;
  }

  if (keywords?.some((keyword) => wordStart(keyword, word) !== -1)) return 40;
  return subsequence(label, word) ? 10 : null;
}

/**
 * The default ranker. Every word has to match somewhere, the best matches come
 * first and ties keep the order they were given in. A word matches a label at a
 * word start first, then anywhere inside a word of three letters or more, then
 * as an ordered subsequence.
 */
export function commandMenuFilter(value: string, search: string, keywords?: string[]) {
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return 1;

  const label = value.toLowerCase();
  const hints = keywords?.map((keyword) => keyword.toLowerCase());
  let score = 0;

  for (const word of words) {
    const match = scoreWord(label, word, hints);
    if (match === null) return 0;
    score += match;
  }

  return score / (words.length * 100);
}

/** The ranges of `text` the query matched, merged for one pass over the string. */
function highlightRanges(text: string, search: string): Range[] {
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  const lower = text.toLowerCase();
  const ranges: Range[] = [];

  for (const word of words) {
    const at = wordStart(lower, word);
    if (at !== -1) {
      ranges.push([at, at + word.length]);
      continue;
    }

    if (word.length >= 3) {
      const inside = lower.indexOf(word);
      if (inside > 0) {
        ranges.push([inside, inside + word.length]);
        continue;
      }
    }

    ranges.push(...(subsequence(lower, word) ?? []));
  }

  ranges.sort((a, b) => a[0] - b[0]);

  const merged: Range[] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([range[0], range[1]]);
  }

  return merged;
}

/** The text with its matched letters at medium weight: a change of weight, not colour. */
function HighlightedText({ text, search }: { text: string; search: string }) {
  const ranges = highlightRanges(text, search);
  if (!ranges.length) return text;

  const marked = Array.from({ length: text.length }, () => false);
  for (const [start, end] of ranges) {
    for (let i = start; i < end; i++) marked[i] = true;
  }

  const parts: ReactNode[] = [];
  for (let i = 0; i < text.length;) {
    let end = i;
    while (end < text.length && marked[end] === marked[i]) end++;

    const part = text.slice(i, end);
    parts.push(
      marked[i] ? (
        <mark key={i} className="bg-transparent font-medium text-inherit">
          {part}
        </mark>
      ) : (
        part
      ),
    );
    i = end;
  }

  return parts;
}

export type CommandMenuFilter = (value: string, search: string, keywords?: string[]) => number;

export interface CommandMenuProps {
  /** Names the palette for screen readers. */
  label?: string;
  children: ReactNode;
  /**
   * Pass these when the items need to close the palette on select. Left out,
   * the menu keeps its own state and closes on Esc or a click outside.
   */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Leave on to let the palette filter and rank items as you type. Turn off
   * when you filter yourself — a search index with its own scoring — and render
   * only the results, in the order you want them.
   */
  shouldFilter?: boolean;
  /**
   * Scores one item against the query. Return 0 to hide it. Defaults to
   * word-start matching with an ordered-subsequence fallback, where every word
   * of the query has to match.
   */
  filter?: CommandMenuFilter;
}

export function CommandMenu({
  label = "Command menu",
  open,
  onOpenChange,
  shouldFilter = true,
  filter = commandMenuFilter,
  children,
}: CommandMenuProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open ?? internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      setInternalOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange],
  );

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // Another palette, or the host app, already claimed the shortcut.
      if (event.defaultPrevented || event.isComposing) return;

      const isPaletteKey = event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey);
      if (!isPaletteKey || event.altKey || event.repeat) return;

      event.preventDefault();
      setOpen(!isOpen);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, setOpen]);

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        {/* Summoned from the keyboard many times a day, so it gets the shortest
            entrance there is: the condense recipe at duration-fast, never the
            modal's 300ms. CSS transitions on Base UI's starting/ending styles,
            so a ⌘K pressed mid-close retargets instead of restarting. */}
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-scrim transition-opacity duration-fast ease-entrance data-[ending-style]:ease-exit data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <DialogPrimitive.Viewport className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto px-4 pb-4 pt-[12vh] sm:pt-[15vh]">
          <DialogPrimitive.Popup
            data-slot="command-menu"
            aria-label={label}
            className={cn(
              "w-full max-w-lg overflow-hidden rounded-xl floating text-popover-foreground outline-none",
              "transition-[opacity,scale,filter] duration-fast ease-entrance data-[ending-style]:ease-exit data-[ending-style]:scale-96 data-[ending-style]:opacity-0 data-[ending-style]:blur-[3px] data-[starting-style]:scale-96 data-[starting-style]:opacity-0 data-[starting-style]:blur-[3px]",
            )}
          >
            <Command label={label} shouldFilter={shouldFilter} filter={filter}>
              {children}
              <CommandMenuStatus />
            </Command>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** The result count, announced without drawing a visible footer of its own. */
function CommandMenuStatus() {
  const search = useCommandState((state) => state.search);
  const count = useCommandState((state) => state.filtered.count);

  const message = search.trim()
    ? count === 0
      ? "No results"
      : `${count} ${count === 1 ? "result" : "results"}`
    : "";

  return (
    <span role="status" aria-live="polite" className="sr-only">
      {message}
    </span>
  );
}

export function CommandMenuInput({
  className,
  children,
  value: valueProp,
  defaultValue,
  onValueChange,
  onKeyDown: onKeyDownProp,
  autoFocus = true,
  ref,
  ...props
}: ComponentProps<typeof CommandInput>) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uncontrolled, setUncontrolled] = useState(
    typeof defaultValue === "string" ? defaultValue : "",
  );
  const value = valueProp ?? uncontrolled;

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  const setInput = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [inputRef, ref],
  );

  function change(next: string) {
    if (valueProp === undefined) setUncontrolled(next);
    onValueChange?.(next);
  }

  function clear() {
    change("");
    inputRef.current?.focus();
  }

  // Escape belongs to the query first: it empties the field instead of closing
  // the palette. Stopping propagation is what keeps Base UI's dismiss handler
  // on the document from closing the dialog in the same keystroke.
  function handleEscape(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.key !== "Escape" || !value) return;

    event.preventDefault();
    event.stopPropagation();
    clear();
  }

  function onInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    onKeyDownProp?.(event);
    handleEscape(event);
  }

  return (
    <div
      data-slot="command-menu-search"
      className="flex h-12 items-center gap-2.5 border-b border-border px-3.5 focus-within:border-ring"
    >
      <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      <CommandInput
        ref={setInput}
        data-slot="command-menu-input"
        value={value}
        onValueChange={change}
        onKeyDown={onInputKeyDown}
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent text-body-regular text-foreground outline-none placeholder:text-muted-foreground",
          className,
        )}
        {...props}
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={clear}
          onKeyDown={handleEscape}
          className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <X aria-hidden className="size-3.5" />
        </button>
      ) : null}
      {children ?? (
        <DialogPrimitive.Close
          aria-label="Close command menu"
          className="grid h-6 min-w-7 shrink-0 cursor-pointer place-items-center rounded-sm border border-border bg-muted px-1.5 text-caption-2-medium text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Esc
        </DialogPrimitive.Close>
      )}
    </div>
  );
}

export function CommandMenuList({
  className,
  onPointerMoveCapture,
  children,
  ...props
}: ComponentProps<typeof CommandList>) {
  const lastPointer = useRef({ x: -1, y: -1 });
  const uid = useId();
  const search = useCommandState((state) => state.search);

  return (
    <CommandList
      data-slot="command-menu-list"
      className={cn(
        "max-h-[21.5rem] overflow-x-hidden overflow-y-auto overscroll-contain p-2 scrollbar-gutter-stable",
        className,
      )}
      // Browsers send pointer moves while the list scrolls under a still
      // pointer; without this guard, wheel-scrolling would move the selection.
      onPointerMoveCapture={(event) => {
        onPointerMoveCapture?.(event);
        if (event.clientX === lastPointer.current.x && event.clientY === lastPointer.current.y) {
          event.stopPropagation();
          return;
        }
        lastPointer.current = { x: event.clientX, y: event.clientY };
      }}
      {...props}
    >
      {/* One namespace per menu and per query: the highlight glides while you
          arrow through a list, but never flies across one that just
          re-filtered under it. */}
      <LayoutGroup id={`${uid}-${search}`}>{children}</LayoutGroup>
    </CommandList>
  );
}

export function CommandMenuEmpty({
  className,
  children,
  ...props
}: ComponentProps<typeof CommandEmpty>) {
  const search = useCommandState((state) => state.search);
  const query = search.trim();

  return (
    <CommandEmpty
      data-slot="command-menu-empty"
      className={cn("px-3 py-10 text-center", className)}
      {...props}
    >
      <div className="grid justify-items-center gap-1">
        <span
          aria-hidden
          className="mb-1 grid size-8 place-items-center rounded-full bg-muted text-muted-foreground"
        >
          <Search className="size-4" />
        </span>
        <div className="max-w-full text-body-medium break-words text-foreground">
          {children ?? (query ? <>No results for “{query}”</> : "No results")}
        </div>
        <p className="text-caption-1-regular text-muted-foreground">
          {query ? "Try a different word or clear the search." : "There is nothing to show yet."}
        </p>
      </div>
    </CommandEmpty>
  );
}

export function CommandMenuGroup({ className, ...props }: ComponentProps<typeof CommandGroup>) {
  return (
    <CommandGroup
      data-slot="command-menu-group"
      className={cn(
        "overflow-hidden p-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-caption-1-medium [&_[cmdk-group-heading]]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function CommandMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof CommandSeparator>) {
  return (
    <CommandSeparator
      data-slot="command-menu-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

export interface CommandMenuItemProps extends ComponentProps<typeof CommandItem> {
  /** A short note after the label. Searched like a keyword. */
  description?: string;
  /** Keycaps drawn at the end of the row. Labels only: bind the keys yourself. */
  shortcut?: readonly string[];
}

export function CommandMenuItem({
  className,
  children,
  description,
  shortcut,
  keywords,
  ref,
  ...props
}: CommandMenuItemProps) {
  const search = useCommandState((state) => state.search);
  const selectedValue = useCommandState((state) => state.value);
  const terms = description?.trim() ? [...(keywords ?? []), description] : keywords;
  const reduce = useReducedMotion();

  // cmdk decides which row is selected and writes it to `data-selected`, but
  // exposes no per-item hook for it. Reading the attribute after cmdk commits
  // it keeps one source of truth instead of re-deriving cmdk's item value.
  const itemRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(false);
  useLayoutEffect(() => {
    setSelected(itemRef.current?.getAttribute("data-selected") === "true");
  }, [selectedValue, search]);

  const setItem = useCallback(
    (node: HTMLDivElement | null) => {
      itemRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  return (
    <CommandItem
      ref={setItem}
      data-slot="command-menu-item"
      keywords={terms}
      className={cn(
        // `isolate` gives the highlight's -z-10 a floor, so it paints under
        // this row's content and never under the list behind it.
        "relative isolate flex min-w-0 cursor-default items-center gap-2.5 rounded-md px-2 py-2 text-body-regular outline-none select-none",
        "data-[selected=true]:text-accent-foreground",
        "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50",
        "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground",
        "data-[selected=true]:[&_svg]:text-foreground",
        className,
      )}
      {...props}
    >
      {selected ? (
        <motion.span
          aria-hidden
          layoutId="command-menu-highlight"
          className="absolute inset-0 -z-10 rounded-md bg-accent"
          transition={reduce ? { duration: 0 } : HIGHLIGHT}
        />
      ) : null}
      {Children.map(children, (child) =>
        typeof child === "string" ? (
          child.trim() ? (
            <span className="min-w-0 shrink truncate">
              <HighlightedText text={child} search={search} />
            </span>
          ) : null
        ) : (
          child
        ),
      )}
      {description ? (
        <span className="min-w-0 shrink truncate text-caption-1-regular text-muted-foreground">
          {description}
        </span>
      ) : null}
      {shortcut?.length ? (
        <KbdGroup keys={shortcut} className="ms-auto hidden shrink-0 sm:inline-flex" />
      ) : null}
    </CommandItem>
  );
}

function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}
