"use client";

import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode, Ref } from "react";

import { cn } from "../../lib/cn";
import { duration, ease } from "../../lib/motion";

export interface DateRange {
  from: Date;
  to?: Date;
}

interface CalendarBase {
  /** The month shown first. Defaults to the selection, or today. */
  defaultMonth?: Date;
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: 0 | 1;
  min?: Date;
  max?: Date;
  /** Return true for any date that cannot be picked: weekends, booked days. */
  isDisabled?: (date: Date) => boolean;
  locale?: string;
  className?: string;
}

export interface CalendarSingleProps extends CalendarBase {
  mode?: "single";
  selected?: Date;
  onSelect?: (date: Date) => void;
}

export interface CalendarRangeProps extends CalendarBase {
  mode: "range";
  selected?: DateRange;
  onSelect?: (range: DateRange) => void;
  /**
   * Refuse a range with a disabled day inside it, as for a booking that cannot
   * span a taken night. Off by default: disabled days can't be an end, but a
   * range of weekdays may still cross a weekend.
   */
  contiguous?: boolean;
}

export type CalendarProps = CalendarSingleProps | CalendarRangeProps;

type View = "days" | "months" | "years";

/* Plain date arithmetic on local midnights. No date library: a calendar needs a
   handful of operations, and each is one line. */
const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const addMonths = (date: Date, months: number) => {
  // Clamp the day, so January 31st plus one month is February 28th, not March 3rd.
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), last));
};
const sameDay = (a?: Date, b?: Date) =>
  !!a &&
  !!b &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();
const sameMonth = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
const key = (date: Date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

/** Twelve years to a page, aligned so a page never splits a decade awkwardly. */
const YEARS_PER_PAGE = 12;
const pageOf = (year: number) => Math.floor(year / YEARS_PER_PAGE) * YEARS_PER_PAGE;

const HELP =
  "Arrow keys move by day and week, Home and End to the start and end of the week, Page Up and Page Down by month, with Shift by year. Enter picks a date. The month and year buttons jump directly; Escape returns from them.";

/**
 * A month grid for picking a date or a range.
 *
 * The keyboard model is the WAI-ARIA date grid: one day is tabbable, arrows move
 * by day and week, Home and End go to the start and end of the week, Page Up and
 * Page Down move a month (with Shift, a year), and moving off the visible month
 * turns the page. Disabled days stay focusable and say so, rather than being
 * skipped, so a screen reader learns why a date can't be picked. Every month
 * renders six weeks, so the grid never changes height and nothing below it
 * jumps; the month and year pickers take exactly the same space.
 *
 * In range mode the first pick sets the start, the second the end — in either
 * order — and the span follows the pointer, or the keyboard, before the second.
 */
export function Calendar(props: CalendarProps) {
  const { weekStartsOn = 0, min, max, isDisabled, locale = "en-US", className } = props;
  const reduce = useReducedMotion() ?? false;
  // Read once, when the calendar mounts, rather than on every render.
  const [today] = useState(() => startOfDay(new Date()));
  const anchor =
    props.mode === "range" ? props.selected?.from : (props.selected as Date | undefined);

  const [month, setMonth] = useState(() => startOfMonth(props.defaultMonth ?? anchor ?? today));
  const [focused, setFocused] = useState<Date>(() => startOfDay(anchor ?? today));
  const [preview, setPreview] = useState<Date | null>(null);
  const [view, setView] = useState<View>("days");
  const [yearPage, setYearPage] = useState(() => pageOf(month.getFullYear()));
  // Which way the page turned, so the next month slides in from that side.
  const [direction, setDirection] = useState<1 | -1>(1);
  const [announcement, setAnnouncement] = useState("");
  // Opening the month or year picker moves focus into it; paging it with the
  // arrow buttons leaves focus on the button that was pressed.
  const [focusChoices, setFocusChoices] = useState(false);

  // A selection set from outside — a preset, a reset — that is not on screen
  // brings its month into view. One the calendar made itself never moves it.
  const anchorKey = anchor ? key(anchor) : null;
  const [seenAnchor, setSeenAnchor] = useState(anchorKey);
  const [ownAnchor, setOwnAnchor] = useState<string | null>(null);
  if (anchorKey !== seenAnchor) {
    setSeenAnchor(anchorKey);
    if (anchor && anchorKey !== ownAnchor && !sameMonth(anchor, month)) {
      setDirection(anchor > month ? 1 : -1);
      setMonth(startOfMonth(anchor));
      setFocused(startOfDay(anchor));
      setView("days");
    }
  }

  const grid = useRef<HTMLDivElement>(null);
  const monthButton = useRef<HTMLButtonElement>(null);
  const yearButton = useRef<HTMLButtonElement>(null);
  const keyboardMoved = useRef(false);
  const returnTo = useRef<"months" | "years" | null>(null);
  const help = useId();
  const choicesId = useId();

  const formats = useMemo(
    () => ({
      month: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
      monthName: new Intl.DateTimeFormat(locale, { month: "long" }),
      monthShort: new Intl.DateTimeFormat(locale, { month: "short" }),
      day: new Intl.DateTimeFormat(locale, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      short: new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" }),
    }),
    [locale],
  );
  const weekdays = useMemo(() => {
    const long = new Intl.DateTimeFormat(locale, { weekday: "long" });
    const short = new Intl.DateTimeFormat(locale, { weekday: "short" });
    // 2023-01-01 was a Sunday.
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(2023, 0, 1 + ((index + weekStartsOn) % 7));
      return { long: long.format(day), short: short.format(day).slice(0, 2) };
    });
  }, [locale, weekStartsOn]);

  const days = useMemo(() => {
    const lead = (month.getDay() - weekStartsOn + 7) % 7;
    const first = addDays(month, -lead);
    return Array.from({ length: 42 }, (_, index) => addDays(first, index));
  }, [month, weekStartsOn]);

  const minDay = min ? startOfDay(min) : undefined;
  const maxDay = max ? startOfDay(max) : undefined;
  const blocked = (date: Date) =>
    (!!minDay && date < minDay) || (!!maxDay && date > maxDay) || !!isDisabled?.(date);

  // Focus follows the roving date only after a key press, never on render: a
  // calendar that steals focus when it mounts is a calendar people tab past.
  // The grid ref only ever points at the present month, so while one month
  // slides out under the next, the query can't land on its twin.
  useEffect(() => {
    if (!keyboardMoved.current) return;
    keyboardMoved.current = false;
    grid.current?.querySelector<HTMLButtonElement>(`[data-key="${key(focused)}"]`)?.focus();
  }, [focused]);

  // Leaving the month or year picker hands focus back to the button that
  // opened it, so Escape never drops the keyboard user on the page body.
  useLayoutEffect(() => {
    if (view !== "days" || !returnTo.current) return;
    (returnTo.current === "months" ? monthButton : yearButton).current?.focus();
    returnTo.current = null;
  }, [view]);

  const range = props.mode === "range" ? props.selected : undefined;
  const contiguous = props.mode === "range" && !!props.contiguous;

  /** Whether every day of a span is pickable, for a `contiguous` range. */
  function spanOpen(from: Date, to: Date) {
    if (!contiguous) return true;
    for (let day = from; day <= to; day = addDays(day, 1)) if (blocked(day)) return false;
    return true;
  }

  function goToMonth(next: Date) {
    const target = startOfMonth(next);
    if (sameMonth(target, month)) return;
    setDirection(target > month ? 1 : -1);
    setMonth(target);
    setPreview(null);
  }

  function moveFocus(next: Date) {
    if (minDay && next < minDay) next = minDay;
    if (maxDay && next > maxDay) next = maxDay;
    keyboardMoved.current = true;
    setFocused(next);
    if (!sameMonth(next, month)) goToMonth(next);
    // While an end is being chosen, the keyboard proposes it as the pointer would.
    if (range?.from && !range.to) setPreview(next);
  }

  function select(date: Date) {
    if (blocked(date)) return;
    setFocused(date);
    if (props.mode === "range") {
      const current = props.selected;
      if (!current?.from || current.to) {
        setOwnAnchor(key(date));
        props.onSelect?.({ from: date });
        setAnnouncement(`Start date ${formats.short.format(date)}. Now pick an end date.`);
      } else {
        const [from, to] = date < current.from ? [date, current.from] : [current.from, date];
        if (!spanOpen(from, to)) {
          setAnnouncement("That range includes unavailable dates. Pick another end date.");
          return;
        }
        setOwnAnchor(key(from));
        props.onSelect?.({ from, to });
        setPreview(null);
        setAnnouncement(`${formats.short.format(from)} to ${formats.short.format(to)} selected.`);
      }
    } else {
      setOwnAnchor(key(date));
      props.onSelect?.(date);
      setAnnouncement(`${formats.short.format(date)} selected.`);
    }
    if (!sameMonth(date, month)) goToMonth(date);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const offset = (focused.getDay() - weekStartsOn + 7) % 7;
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => addDays(focused, -offset),
      End: () => addDays(focused, 6 - offset),
      PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    moveFocus(move());
  }

  // The range to paint: the committed one, or the one being proposed — unless
  // a `contiguous` range could not take it.
  const proposed = range?.from && !range.to && preview ? preview : undefined;
  const rangeEnd = range?.to ?? proposed;
  const [lo, hi] = (() => {
    if (!range?.from) return [undefined, undefined];
    if (!rangeEnd) return [range.from, range.from];
    const pair = rangeEnd < range.from ? [rangeEnd, range.from] : [range.from, rangeEnd];
    return range.to || spanOpen(pair[0]!, pair[1]!) ? pair : [range.from, range.from];
  })();

  // The page buttons carry the focused day with them, so the arrow keys continue
  // from the month on screen rather than from the one that was left.
  function turn(step: 1 | -1) {
    setFocusChoices(false);
    if (view === "years") {
      setDirection(step);
      setYearPage((page) => page + step * YEARS_PER_PAGE);
      return;
    }
    const months = view === "months" ? step * 12 : step;
    setDirection(step);
    setMonth((current) => addMonths(current, months));
    setFocused((current) => addMonths(current, months));
    setPreview(null);
  }

  const minMonth = minDay ? startOfMonth(minDay) : undefined;
  const maxMonth = maxDay ? startOfMonth(maxDay) : undefined;
  const year = month.getFullYear();
  const atStart =
    view === "years"
      ? !!minDay && yearPage <= minDay.getFullYear()
      : view === "months"
        ? !!minDay && year <= minDay.getFullYear()
        : !!minMonth && month <= minMonth;
  const atEnd =
    view === "years"
      ? !!maxDay && yearPage + YEARS_PER_PAGE - 1 >= maxDay.getFullYear()
      : view === "months"
        ? !!maxDay && year >= maxDay.getFullYear()
        : !!maxMonth && month >= maxMonth;

  function openChoices(next: "months" | "years") {
    if (view === next) {
      returnTo.current = next;
      setView("days");
      return;
    }
    if (next === "years") setYearPage(pageOf(year));
    setPreview(null);
    setFocusChoices(true);
    setView(next);
  }

  // Twelve entries, rebuilt per render: cheaper than keeping a memo honest.
  const choices = (() => {
    if (view === "months") {
      return Array.from({ length: 12 }, (_, index) => {
        const date = new Date(year, index, 1);
        return {
          id: String(index),
          label: formats.monthName.format(date),
          short: formats.monthShort.format(date),
          selected: index === month.getMonth(),
          disabled: (!!minMonth && date < minMonth) || (!!maxMonth && date > maxMonth),
        };
      });
    }
    return Array.from({ length: YEARS_PER_PAGE }, (_, index) => {
      const value = yearPage + index;
      return {
        id: String(value),
        // Years as strings, so a locale never groups them into "2,026".
        label: String(value),
        short: String(value),
        selected: value === year,
        disabled:
          (!!minDay && value < minDay.getFullYear()) || (!!maxDay && value > maxDay.getFullYear()),
      };
    });
  })();

  function choose(id: string) {
    if (view === "years") {
      // A year drills into its months rather than guessing one.
      const target = new Date(Number(id), month.getMonth(), 1);
      setDirection(target > month ? 1 : -1);
      setMonth(target);
      setFocused((current) => addMonths(current, (Number(id) - year) * 12));
      setFocusChoices(true);
      setView("months");
      return;
    }
    const target = new Date(year, Number(id), 1);
    setDirection(target >= month ? 1 : -1);
    setMonth(target);
    setFocused((current) => addMonths(current, Number(id) - current.getMonth()));
    returnTo.current = "months";
    setView("days");
  }

  const focusInMonth = sameMonth(focused, month);
  const pageKey =
    view === "years" ? `years-${yearPage}` : view === "months" ? `months-${year}` : key(month);
  const motionState = { direction, reduce };

  return (
    <div data-slot="calendar" className={cn("w-full max-w-[18rem] select-none", className)}>
      <div className="flex items-center justify-between gap-2 pb-3">
        <div className="flex min-w-0 items-center gap-0.5">
          {view !== "years" ? (
            <HeaderButton
              ref={monthButton}
              open={view === "months"}
              controls={choicesId}
              label="Choose month"
              onClick={() => openChoices("months")}
            >
              {formats.monthName.format(month)}
            </HeaderButton>
          ) : null}
          <HeaderButton
            ref={yearButton}
            open={view === "years"}
            controls={choicesId}
            label="Choose year"
            muted={view === "days"}
            onClick={() => openChoices("years")}
          >
            {view === "years" ? `${yearPage}–${yearPage + YEARS_PER_PAGE - 1}` : String(year)}
          </HeaderButton>
        </div>
        <div className="flex shrink-0 gap-1">
          <NavButton
            label={
              view === "years"
                ? "Previous years"
                : view === "months"
                  ? "Previous year"
                  : "Previous month"
            }
            disabled={atStart}
            onClick={() => turn(-1)}
          />
          <NavButton
            label={view === "years" ? "Next years" : view === "months" ? "Next year" : "Next month"}
            next
            disabled={atEnd}
            onClick={() => turn(1)}
          />
        </div>
      </div>

      {/* The page turns with a small slide from the side it came from: paging
          months happens tens of times a day, so it is barely there. Popped out
          of layout as it leaves, so the grid never doubles in height. */}
      <div className="relative" onPointerLeave={() => setPreview(null)}>
        <AnimatePresence initial={false} mode="popLayout" custom={motionState}>
          <motion.div
            key={pageKey}
            custom={motionState}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
          >
            {view === "days" ? (
              <DayGrid
                gridRef={grid}
                label={formats.month.format(month)}
                help={help}
                onKeyDown={onKeyDown}
              >
                <div role="row" className="grid grid-cols-7 pb-1">
                  {weekdays.map((weekday) => (
                    <span
                      key={weekday.long}
                      role="columnheader"
                      aria-label={weekday.long}
                      className="grid h-7 place-items-center text-caption-2-medium text-muted-foreground"
                    >
                      {weekday.short}
                    </span>
                  ))}
                </div>
                {Array.from({ length: 6 }, (_, week) => (
                  <div key={week} role="row" className="grid grid-cols-7">
                    {days.slice(week * 7, week * 7 + 7).map((date) => {
                      const outside = !sameMonth(date, month);
                      const disabled = blocked(date);
                      const isStart = sameDay(date, lo);
                      const isEnd = sameDay(date, hi);
                      const inRange = !!lo && !!hi && date > lo && date < hi;
                      const spans = !!lo && !!hi && !sameDay(lo, hi);
                      const selected =
                        props.mode === "range" ? isStart || isEnd : sameDay(date, props.selected);
                      // Roving tabindex: exactly one day in the tab order.
                      const tabbable = focusInMonth
                        ? sameDay(date, focused)
                        : !outside && date.getDate() === 1;

                      return (
                        <div
                          key={key(date)}
                          role="gridcell"
                          aria-selected={selected || inRange || undefined}
                          className={cn(
                            "relative p-0.5",
                            // The band behind a range: flat through the middle,
                            // rounded at the ends. It follows the pointer on the
                            // frame — a fading band trails a moving hand.
                            (inRange || ((isStart || isEnd) && spans)) &&
                              "before:absolute before:inset-y-0.5 before:bg-brand-subtle",
                            inRange && "before:inset-x-0",
                            isStart && spans && "before:start-1/2 before:end-0",
                            isEnd && spans && "before:start-0 before:end-1/2",
                          )}
                        >
                          <button
                            type="button"
                            data-key={key(date)}
                            tabIndex={tabbable ? 0 : -1}
                            aria-disabled={disabled || undefined}
                            aria-label={`${formats.day.format(date)}${disabled ? ", unavailable" : ""}`}
                            aria-current={sameDay(date, today) ? "date" : undefined}
                            aria-pressed={selected}
                            onClick={() => select(date)}
                            onPointerEnter={(event) => {
                              // Touch has no hover: a preview there would stick
                              // to wherever the finger last landed.
                              if (event.pointerType !== "touch" && range?.from && !range.to)
                                setPreview(date);
                            }}
                            onFocus={() => setFocused(date)}
                            className={cn(
                              "relative grid aspect-square w-full cursor-pointer place-items-center rounded-lg text-body-2-regular tabular-nums outline-none",
                              "focus-visible:ring-2 focus-visible:ring-ring",
                              outside ? "text-text-tertiary" : "text-foreground",
                              !selected && "hover:bg-accent",
                              inRange && "text-brand-strong hover:bg-ghost-hover",
                              selected && "bg-button-primary text-primary-foreground",
                              disabled &&
                                "cursor-not-allowed text-text-disabled line-through hover:bg-transparent",
                            )}
                          >
                            {date.getDate()}
                            {sameDay(date, today) && !selected ? (
                              <span
                                aria-hidden
                                className="absolute bottom-1 size-1 rounded-full bg-brand"
                              />
                            ) : null}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </DayGrid>
            ) : (
              <Choices
                id={choicesId}
                focusOnMount={focusChoices}
                label={
                  view === "months"
                    ? `Choose a month in ${year}`
                    : `Choose a year from ${yearPage} to ${yearPage + YEARS_PER_PAGE - 1}`
                }
                choices={choices}
                onChoose={choose}
                onClose={() => {
                  returnTo.current = view === "years" ? "years" : "months";
                  setView("days");
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <p id={help} className="sr-only">
        {HELP}
      </p>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}

// Exits are faster than entrances and take the exit curve; reduced motion keeps
// only the fade, so the page still reads as changing.
const pageVariants = {
  enter: ({ direction, reduce }: { direction: number; reduce: boolean }) => ({
    opacity: 0,
    x: reduce ? 0 : direction * 8,
  }),
  center: { opacity: 1, x: 0, transition: { duration: duration.fast, ease: ease.entrance } },
  exit: ({ direction, reduce }: { direction: number; reduce: boolean }) => ({
    opacity: 0,
    x: reduce ? 0 : direction * -6,
    transition: { duration: duration.fast * 0.8, ease: ease.exit },
  }),
};

/**
 * The day grid of one month. While it slides out under the next month it is
 * inert and drops the shared ref, so focus and the keyboard only ever reach
 * the month that is arriving.
 */
function DayGrid({
  gridRef,
  label,
  help,
  onKeyDown,
  children,
}: {
  gridRef: Ref<HTMLDivElement>;
  label: string;
  help: string;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  children: ReactNode;
}) {
  const present = useIsPresent();
  return (
    <div
      ref={present ? gridRef : undefined}
      role="grid"
      tabIndex={-1}
      inert={!present}
      aria-label={label}
      aria-describedby={help}
      onKeyDown={onKeyDown}
    >
      {children}
    </div>
  );
}

/**
 * The month or year picker that stands in for the days. Three columns and four
 * rows of the same height as the six-week grid, so opening it never resizes the
 * calendar. Arrows rove, Enter picks, and Escape goes back to the days without
 * closing a popover the calendar sits in.
 */
function Choices({
  id,
  focusOnMount,
  label,
  choices,
  onChoose,
  onClose,
}: {
  id: string;
  focusOnMount: boolean;
  label: string;
  choices: { id: string; label: string; short: string; selected: boolean; disabled: boolean }[];
  onChoose: (id: string) => void;
  onClose: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const present = useIsPresent();
  const tabbable =
    choices.find((choice) => choice.selected && !choice.disabled)?.id ??
    choices.find((choice) => !choice.disabled)?.id;

  // Opening the picker is a request to choose, so focus lands on the current
  // value. Only for the present page: a page sliding out must not take focus.
  useLayoutEffect(() => {
    if (!present || !focusOnMount) return;
    root.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
  }, [present, focusOnMount]);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape") {
      // Stopped here, or Base UI's dismiss handler on the document would close
      // the popover around the calendar in the same keystroke.
      event.preventDefault();
      event.stopPropagation();
      onClose();
      return;
    }
    const buttons = Array.from(root.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const index = buttons.indexOf(event.currentTarget);
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -3,
      ArrowDown: 3,
    };
    let target =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? buttons.length - 1
          : steps[event.key] !== undefined
            ? index + steps[event.key]!
            : null;
    if (target === null) return;
    event.preventDefault();
    const step = event.key === "Home" ? 1 : event.key === "End" ? -1 : Math.sign(steps[event.key]!);
    while (buttons[target]?.disabled) target += step;
    buttons[target]?.focus();
  }

  return (
    <div className="relative">
      {/* An invisible stand-in for the day grid — its weekday row and six square
          weeks — gives this view the grid's exact height at any width, so
          swapping between them moves nothing. */}
      <div aria-hidden className="invisible">
        <div className="h-7 pb-1 box-content" />
        <div className="grid grid-cols-7">
          {Array.from({ length: 42 }, (_, index) => (
            <div key={index} className="aspect-square" />
          ))}
        </div>
      </div>
      <div
        ref={root}
        id={id}
        role="group"
        aria-label={label}
        inert={!present}
        className="absolute inset-0 grid grid-cols-3 grid-rows-4 gap-1 pt-1"
      >
        {choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            disabled={choice.disabled}
            aria-label={choice.label === choice.short ? undefined : choice.label}
            aria-pressed={choice.selected}
            tabIndex={choice.id === tabbable ? 0 : -1}
            onClick={() => onChoose(choice.id)}
            onKeyDown={onKeyDown}
            className={cn(
              "grid cursor-pointer place-items-center rounded-lg text-body-2-regular tabular-nums outline-none",
              "focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:text-text-disabled",
              choice.selected
                ? "bg-button-primary text-primary-foreground"
                : "text-foreground hover:bg-accent disabled:hover:bg-transparent",
            )}
          >
            {choice.short}
          </button>
        ))}
      </div>
    </div>
  );
}

function HeaderButton({
  ref,
  open,
  controls,
  label,
  muted,
  onClick,
  children,
}: {
  ref: Ref<HTMLButtonElement>;
  open: boolean;
  controls: string;
  label: string;
  muted?: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={`${label}, ${children}`}
      aria-expanded={open}
      aria-controls={open ? controls : undefined}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-body-semibold tabular-nums outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
        muted ? "text-muted-foreground hover:text-foreground" : "text-foreground",
      )}
    >
      {children}
      <svg
        viewBox="0 0 16 16"
        aria-hidden
        className={cn("size-3 text-muted-foreground", open && "rotate-180")}
      >
        <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </button>
  );
}

function NavButton({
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
      className="grid size-7 cursor-pointer place-items-center rounded-md border border-button-secondary bg-button-secondary text-muted-foreground hover:border-control-border-hover/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:border-control-border-active/40 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <svg viewBox="0 0 16 16" aria-hidden className={cn("size-3.5", next && "rotate-180")}>
        <path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </button>
  );
}
