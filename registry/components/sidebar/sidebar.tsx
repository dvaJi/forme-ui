"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { ChevronRight, PanelLeft } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Transition } from "motion/react";
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from "react";
import type { ComponentProps, ElementType, MouseEvent, ReactNode } from "react";

import { cn } from "../../lib/cn";
import { duration, ease } from "../../lib/motion";
import { Button } from "../button/button";
import type { ButtonProps } from "../button/button";
import { Tooltip, TooltipContent } from "../tooltip/tooltip";

/*
 *   <Sidebar sidebar={<>
 *     <SidebarHeader>…brand</SidebarHeader>
 *     <SidebarContent>
 *       <SidebarGroup title="Workspace">
 *         <SidebarItem href="/" icon={<Home />} active>Overview</SidebarItem>
 *         <SidebarSub icon={<Folder />} label="Projects">
 *           <SidebarSubItem href="/atlas">Atlas</SidebarSubItem>
 *         </SidebarSub>
 *       </SidebarGroup>
 *     </SidebarContent>
 *     <SidebarFooter>…account</SidebarFooter>
 *   </>}>
 *     <header><SidebarTrigger /> …</header>
 *     <main>…</main>
 *   </Sidebar>
 */

export type SidebarCollapsible = "icon" | "offcanvas" | "none";

interface SidebarState {
  /** The rail is narrowed to its icons. Never true inside the sheet. */
  collapsed: boolean;
  /** The parts are inside the narrow-screen sheet. */
  inSheet: boolean;
  reduce: boolean;
  /** Distinct per copy: the sidebar renders twice, and one highlight must not fly to the other. */
  highlightId: string;
  expanded: boolean;
  /** The rail is on screen, so the trigger collapses it rather than opening the sheet. */
  railShown: boolean;
  sheetOpen: boolean;
  collapsible: SidebarCollapsible;
  setExpanded: (expanded: boolean) => void;
  toggle: () => void;
  closeSheet: () => void;
}

const SidebarContext = createContext<SidebarState | null>(null);

function useSidebar() {
  const state = useContext(SidebarContext);
  if (!state) throw new Error("Sidebar parts must be used inside <Sidebar>.");
  return state;
}

// Critically damped: an `offcanvas` rail closes against a hard zero width,
// and any overshoot would press into it and snap back.
const widthSpring: Transition = { type: "spring", stiffness: 420, damping: 40, mass: 0.7 };
const instant: Transition = { duration: 0 };
// Labels leave quickly as the rail starts to narrow and arrive once it has
// opened far enough to hold them.
const labelIn: Transition = { duration: duration.standard, delay: 0.06, ease: ease.entrance };
const labelOut: Transition = { duration: duration.fast, ease: ease.exit };

export interface SidebarProps extends ComponentProps<"div"> {
  /** The navigation: a rail beside the content on wide screens, a sheet on narrow ones. */
  sidebar: ReactNode;
  /** Whether the rail is expanded, for controlled use. */
  expanded?: boolean;
  /** Whether the rail starts expanded, when uncontrolled. */
  defaultExpanded?: boolean;
  /** Called when the rail expands or collapses. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Collapse to a rail of icons, slide fully away, or stay open. */
  collapsible?: SidebarCollapsible;
  /** Whether the narrow-screen sheet is open, for controlled use: close it after an action in a menu. */
  sheetOpen?: boolean;
  /** Called when the sheet opens or closes. */
  onSheetOpenChange?: (open: boolean) => void;
  /** Toggle with Ctrl+B or ⌘B. Off by default, so two sidebars on a page never both answer. */
  shortcut?: boolean;
  /** The accessible name of the navigation landmark and the sheet. */
  label?: string;
}

/**
 * An app frame whose sidebar collapses to an icon rail or slides away, with a
 * highlight that glides to the current page.
 *
 * It responds to its own width, not the window's, so it behaves the same full
 * screen or framed in a page: from 48rem the sidebar is a rail beside the
 * content; narrower, `SidebarTrigger` opens it as a modal sheet that traps
 * focus and closes on Escape, on a link, on anything marked
 * `data-sidebar-close`, or as the frame widens past the breakpoint. Menus
 * inside it still open above it. The sidebar is rendered in both places, so
 * keep ids out of it.
 */
export function Sidebar({
  sidebar,
  expanded: expandedProp,
  defaultExpanded = true,
  onExpandedChange,
  collapsible = "icon",
  sheetOpen: sheetOpenProp,
  onSheetOpenChange,
  shortcut = false,
  label = "Navigation",
  className,
  children,
  ...props
}: SidebarProps) {
  const reduce = useReducedMotion() ?? false;
  const id = useId();
  const rail = useRef<HTMLElement>(null);
  const [ownSheetOpen, setOwnSheetOpen] = useState(false);
  const sheetOpen = sheetOpenProp ?? ownSheetOpen;
  const [railShown, setRailShown] = useState(true);
  const [ownExpanded, setOwnExpanded] = useState(defaultExpanded);
  const expanded = expandedProp ?? ownExpanded;

  function setSheetOpen(next: boolean) {
    if (sheetOpenProp === undefined) setOwnSheetOpen(next);
    onSheetOpenChange?.(next);
  }

  function setExpanded(next: boolean) {
    if (collapsible === "none") return;
    if (expandedProp === undefined) setOwnExpanded(next);
    onExpandedChange?.(next);
  }

  // The rail is hidden below the breakpoint, and that is the test: one
  // trigger, and it does whatever this width calls for.
  function toggle() {
    if (rail.current?.checkVisibility()) setExpanded(!expanded);
    else setSheetOpen(!sheetOpen);
  }

  // A sheet left open as the frame widens would keep the page modal behind
  // navigation the rail now shows.
  const closeOnWiden = useEffectEvent(() => {
    if (sheetOpen) setSheetOpen(false);
  });
  useEffect(() => {
    const element = rail.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const shown = element.checkVisibility();
      setRailShown(shown);
      if (shown) closeOnWiden();
    });
    observer.observe(element.parentElement ?? element);
    return () => observer.disconnect();
  }, []);

  // An effect event, so the listener always toggles from the current state
  // without being torn down and added again on every change.
  const onShortcut = useEffectEvent(toggle);
  useEffect(() => {
    if (!shortcut) return;
    function onKey(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "b" || !(event.metaKey || event.ctrlKey)) return;
      // Bold, in whatever field has focus, wins.
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      event.preventDefault();
      onShortcut();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut]);

  const collapsed = collapsible !== "none" && !expanded;
  const shared = {
    reduce,
    expanded,
    setExpanded,
    toggle,
    closeSheet: () => setSheetOpen(false),
    railShown,
    sheetOpen,
    collapsible,
  };
  const width = !collapsed
    ? "var(--sidebar-width)"
    : collapsible === "icon"
      ? "var(--sidebar-rail)"
      : "0px";

  return (
    <div
      data-slot="sidebar"
      data-state={expanded ? "expanded" : "collapsed"}
      className={cn(
        "@container/sidebar flex h-full min-h-0 w-full bg-background text-foreground [--sidebar-rail:3.25rem] [--sidebar-width:15rem]",
        className,
      )}
      {...props}
    >
      <SidebarContext.Provider
        value={{ ...shared, collapsed, inSheet: false, highlightId: `${id}-rail` }}
      >
        <motion.aside
          ref={rail}
          aria-label={label}
          initial={false}
          animate={{ width }}
          transition={reduce ? instant : widthSpring}
          // `inert` while slid away, so Tab never lands on a link nobody can see.
          inert={collapsed && collapsible === "offcanvas"}
          data-state={collapsed ? "collapsed" : "expanded"}
          className={cn(
            "group/sidebar relative hidden shrink-0 overflow-hidden @3xl/sidebar:block",
            !(collapsed && collapsible === "offcanvas") && "border-e border-border",
          )}
        >
          {/* A fixed-width column the aside clips, so an `offcanvas` rail slides
              behind its edge instead of squeezing what it holds. */}
          <div
            className={cn(
              "flex h-full flex-col",
              collapsible === "offcanvas" ? "w-(--sidebar-width)" : "w-full",
            )}
          >
            {sidebar}
          </div>
          {/* A wide target on the edge for a pointer; the trigger and the
              shortcut are the keyboard's way. */}
          {collapsible === "none" ? null : (
            <button
              type="button"
              tabIndex={-1}
              aria-hidden
              onClick={() => setExpanded(!expanded)}
              className="absolute inset-y-0 end-0 w-2 cursor-ew-resize after:absolute after:inset-y-0 after:end-0 after:w-px hover:after:bg-line"
            />
          )}
        </motion.aside>
      </SidebarContext.Provider>

      <SidebarContext.Provider
        value={{ ...shared, collapsed: false, inSheet: true, highlightId: `${id}-sheet` }}
      >
        {/* Base UI's dialog rather than a native one: a native modal sits in the
            top layer, and the menus inside it, portalled to the body, would
            open underneath it and be inert. */}
        <DialogPrimitive.Root open={sheetOpen} onOpenChange={setSheetOpen}>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-scrim transition-opacity duration-enter ease-entrance data-[ending-style]:opacity-0 data-[ending-style]:duration-fast data-[ending-style]:ease-exit data-[starting-style]:opacity-0" />
            {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
            <DialogPrimitive.Popup
              aria-label={label}
              onClick={(event) => {
                // Following a link, or anything marked to, ends the visit to the sheet.
                if ((event.target as Element).closest("a[href], [data-sidebar-close]")) {
                  setSheetOpen(false);
                }
              }}
              className={cn(
                "fixed inset-y-0 start-0 z-50 flex h-dvh w-72 max-w-[85vw] flex-col border-e border-border bg-background text-foreground outline-none",
                "transition-[translate] duration-enter ease-entrance data-[ending-style]:duration-fast data-[ending-style]:ease-exit",
                "data-[starting-style]:-translate-x-full data-[ending-style]:-translate-x-full rtl:data-[starting-style]:translate-x-full rtl:data-[ending-style]:translate-x-full",
              )}
            >
              {sidebar}
            </DialogPrimitive.Popup>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      </SidebarContext.Provider>

      <SidebarContext.Provider
        value={{ ...shared, collapsed, inSheet: false, highlightId: `${id}-main` }}
      >
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </SidebarContext.Provider>
    </div>
  );
}

export interface SidebarTriggerProps extends Omit<ButtonProps, "iconOnly" | "leadingIcon"> {}

/** Collapses or expands the rail; on a narrow frame, opens the sheet. */
export function SidebarTrigger({
  className,
  variant = "ghost",
  size = "small",
  onClick,
  "aria-label": ariaLabel = "Toggle navigation",
  ...props
}: SidebarTriggerProps) {
  const { expanded, toggle, sheetOpen, railShown, collapsible } = useSidebar();
  return (
    <Button
      variant={variant}
      size={size}
      iconOnly
      leadingIcon={PanelLeft}
      aria-label={ariaLabel}
      aria-expanded={railShown ? expanded : sheetOpen}
      data-slot="sidebar-trigger"
      // A rail that never collapses leaves the trigger only the sheet to open.
      className={cn(collapsible === "none" && "@3xl/sidebar:hidden", className)}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggle();
      }}
      {...props}
    />
  );
}

/** The brand or workspace switcher at the top. On the icon rail, its first 52px show. */
export function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn("flex h-14 shrink-0 items-center gap-2.5 px-3", className)}
      {...props}
    />
  );
}

export function SidebarContent({
  className,
  "aria-label": ariaLabel = "Main",
  ...props
}: ComponentProps<"nav">) {
  return (
    <nav
      data-slot="sidebar-content"
      aria-label={ariaLabel}
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto overscroll-contain px-2 py-2",
        className,
      )}
      {...props}
    />
  );
}

/** The account, a usage meter: whatever sits under the nav. */
export function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn("shrink-0 border-t border-border p-2", className)}
      {...props}
    />
  );
}

export interface SidebarGroupProps extends Omit<ComponentProps<"div">, "title"> {
  title?: ReactNode;
}

/** A titled run of items. The title fades on the icon rail but keeps its line, so nothing jumps. */
export function SidebarGroup({ title, className, children, ...props }: SidebarGroupProps) {
  const { collapsed } = useSidebar();
  return (
    <div data-slot="sidebar-group" className={cn("flex flex-col gap-1", className)} {...props}>
      {title ? (
        <p
          aria-hidden={collapsed}
          className={cn(
            "truncate px-2.5 text-caption-2-semibold text-text-tertiary transition-opacity duration-fast ease-exit",
            collapsed && "opacity-0",
          )}
        >
          {title}
        </p>
      ) : null}
      <ul className="flex flex-col gap-0.5">{children}</ul>
    </div>
  );
}

const row =
  "relative flex h-9 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-start text-body-medium text-muted-foreground no-underline outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:text-brand-strong aria-[current=page]:hover:bg-transparent [&_svg]:size-4 [&_svg]:shrink-0";

/** The label beside an icon: it fades out as the rail narrows and back as it opens. */
function RowLabel({ children }: { children: ReactNode }) {
  const { collapsed, reduce } = useSidebar();
  return (
    <motion.span
      initial={false}
      animate={{ opacity: collapsed ? 0 : 1 }}
      transition={reduce ? instant : collapsed ? labelOut : labelIn}
      className="relative min-w-0 flex-1 truncate"
    >
      {children}
    </motion.span>
  );
}

/**
 * On the icon rail an item is only its icon, so it takes its label as its
 * name and shows it in a tooltip. Always wrapped, with the tooltip switched off
 * while expanded, so collapsing never remounts the focused link.
 */
function RailTooltip({ label, children }: { label: ReactNode; children: ReactNode }) {
  const { collapsed } = useSidebar();
  return (
    <Tooltip disabled={!collapsed}>
      {children}
      <TooltipContent side="inline-end" sideOffset={10}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

export interface SidebarItemProps extends Omit<ComponentProps<"a">, "children"> {
  /** The label. Plain text also names the item on the icon rail. */
  children: ReactNode;
  icon?: ReactNode;
  /** The page this item is for is the one on screen. The highlight glides here. */
  active?: boolean;
  /** A count after the label, drawn as a quiet pill, or your own Badge. Hidden on the icon rail. */
  badge?: ReactNode;
  /** The link component, such as Next's `Link`. A link with `href`, a button without. */
  as?: ElementType;
}

export function SidebarItem({
  children,
  icon,
  active = false,
  badge,
  as,
  href,
  className,
  onClick,
  ...props
}: SidebarItemProps) {
  const { collapsed, reduce, highlightId, closeSheet, inSheet } = useSidebar();
  const Element: ElementType = as ?? (href === undefined ? "button" : "a");
  const name = typeof children === "string" ? children : undefined;

  return (
    <li className="relative">
      <RailTooltip label={children}>
        <TooltipPrimitive.Trigger
          render={
            <Element
              href={href}
              type={Element === "button" ? "button" : undefined}
              aria-current={active ? "page" : undefined}
              aria-label={collapsed ? name : undefined}
              data-slot="sidebar-item"
              className={cn(row, className)}
              onClick={(event: MouseEvent<HTMLAnchorElement>) => {
                onClick?.(event);
                if (inSheet && !event.defaultPrevented) closeSheet();
              }}
              {...props}
            />
          }
        >
          {active ? (
            <motion.span
              layoutId={highlightId}
              transition={reduce ? instant : { type: "spring", stiffness: 520, damping: 42 }}
              className="absolute inset-0 rounded-md bg-brand-subtle"
            />
          ) : null}
          {icon ? (
            <span aria-hidden className="relative grid shrink-0 place-items-center">
              {icon}
            </span>
          ) : null}
          <RowLabel>{children}</RowLabel>
          {badge === undefined || badge === null || collapsed ? null : typeof badge === "string" ||
            typeof badge === "number" ? (
            <span className="relative shrink-0 rounded-full bg-muted px-1.5 text-caption-2-semibold text-muted-foreground tnum">
              {badge}
            </span>
          ) : (
            <span className="relative shrink-0">{badge}</span>
          )}
        </TooltipPrimitive.Trigger>
      </RailTooltip>
    </li>
  );
}

export interface SidebarSubProps {
  /** The label of the row that opens the group. */
  label: string;
  icon?: ReactNode;
  /** Whether the group is open, for controlled use. */
  open?: boolean;
  /** Whether the group starts open, when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** `SidebarSubItem`s. */
  children: ReactNode;
  className?: string;
}

/**
 * A row that unfolds a nested list. The list cannot fit on the icon rail, so
 * opening it from there expands the rail first.
 */
export function SidebarSub({
  label,
  icon,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
  className,
}: SidebarSubProps) {
  const { collapsed, reduce, setExpanded } = useSidebar();
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const open = openProp ?? ownOpen;
  const listId = useId();
  const shown = open && !collapsed;

  function setOpen(next: boolean) {
    if (openProp === undefined) setOwnOpen(next);
    onOpenChange?.(next);
  }

  return (
    <li className={cn("relative", className)}>
      <RailTooltip label={label}>
        <TooltipPrimitive.Trigger
          render={
            <button
              type="button"
              aria-expanded={shown}
              aria-controls={listId}
              aria-label={collapsed ? label : undefined}
              data-slot="sidebar-sub-trigger"
              className={row}
              onClick={() => {
                if (collapsed) {
                  setExpanded(true);
                  setOpen(true);
                } else setOpen(!open);
              }}
            />
          }
        >
          {icon ? (
            <span aria-hidden className="relative grid shrink-0 place-items-center">
              {icon}
            </span>
          ) : null}
          <RowLabel>{label}</RowLabel>
          <motion.span
            aria-hidden
            initial={false}
            animate={{ rotate: shown ? 90 : 0, opacity: collapsed ? 0 : 1 }}
            transition={reduce ? instant : { duration: duration.standard, ease: ease.standard }}
            className="relative grid shrink-0 place-items-center text-text-tertiary rtl:-scale-x-100"
          >
            <ChevronRight />
          </motion.span>
        </TooltipPrimitive.Trigger>
      </RailTooltip>
      <AnimatePresence initial={false}>
        {shown ? (
          <motion.div
            key="list"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{
              height: "auto",
              opacity: 1,
              transition: reduce ? instant : { duration: duration.standard, ease: ease.entrance },
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: reduce ? instant : { duration: duration.fast, ease: ease.exit },
            }}
            className="overflow-hidden"
          >
            {/* The padding sits inside the clipped box, so the height
                animation carries the gap rather than snapping it. */}
            <ul
              id={listId}
              className="ms-[1.1rem] flex flex-col gap-0.5 border-s border-border py-1 ps-2"
            >
              {children}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

export interface SidebarSubItemProps extends ComponentProps<"a"> {
  active?: boolean;
  /** The link component, such as Next's `Link`. A link with `href`, a button without. */
  as?: ElementType;
}

export function SidebarSubItem({
  active = false,
  as,
  href,
  className,
  onClick,
  ...props
}: SidebarSubItemProps) {
  const { closeSheet, inSheet } = useSidebar();
  const Element: ElementType = as ?? (href === undefined ? "button" : "a");
  return (
    <li>
      <Element
        href={href}
        type={Element === "button" ? "button" : undefined}
        aria-current={active ? "page" : undefined}
        data-slot="sidebar-sub-item"
        className={cn(
          "flex h-8 w-full min-w-0 cursor-pointer items-center truncate rounded-md px-2.5 text-start text-body-2-regular text-muted-foreground no-underline outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-accent aria-[current=page]:text-foreground",
          className,
        )}
        onClick={(event: MouseEvent<HTMLAnchorElement>) => {
          onClick?.(event);
          if (inSheet && !event.defaultPrevented) closeSheet();
        }}
        {...props}
      />
    </li>
  );
}
