"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { useRef } from "react";
import type { ComponentProps, PointerEvent } from "react";

import { renderAsChild } from "../../lib/as-child";
import { cn } from "../../lib/cn";

/**
 * A bottom sheet: the mobile-native way to show a panel.
 *
 * It is a Base UI dialog underneath, so the focus trap, the inert page, Esc and
 * the return of focus are the dialog's. What the drawer adds is the gesture:
 * drag the sheet down by its handle or header and it follows the finger, then
 * either springs back or — past a third of its height, or on a quick flick —
 * closes. The drag writes a transform straight to the element rather than
 * through state, so it runs at the pointer's frame rate with no re-render.
 */
export function Drawer(props: ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root {...props} />;
}

export interface DrawerTriggerProps extends ComponentProps<typeof DialogPrimitive.Trigger> {
  asChild?: boolean;
}

export function DrawerTrigger({ asChild, children, ...props }: DrawerTriggerProps) {
  return (
    <DialogPrimitive.Trigger {...renderAsChild(asChild, children)} {...props}>
      {children}
    </DialogPrimitive.Trigger>
  );
}

export interface DrawerCloseProps extends ComponentProps<typeof DialogPrimitive.Close> {
  asChild?: boolean;
}

export function DrawerClose({ asChild, children, ...props }: DrawerCloseProps) {
  return (
    <DialogPrimitive.Close {...renderAsChild(asChild, children)} {...props}>
      {children}
    </DialogPrimitive.Close>
  );
}

export function DrawerContent({
  className,
  children,
  ...props
}: ComponentProps<typeof DialogPrimitive.Popup>) {
  const sheet = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ startY: number; startTime: number; dy: number } | null>(null);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    // Only the handle and the header start a drag; the body scrolls.
    if (!(event.target as HTMLElement).closest("[data-drawer-grip]")) return;
    if ((event.target as HTMLElement).closest("button, a, input, textarea, select")) return;
    drag.current = { startY: event.clientY, startTime: performance.now(), dy: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (sheet.current) sheet.current.style.transition = "none";
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || !sheet.current) return;
    const raw = event.clientY - state.startY;
    // Upward drag is resisted rather than blocked, so the sheet feels attached.
    state.dy = raw < 0 ? raw / 6 : raw;
    sheet.current.style.transform = `translateY(${state.dy}px)`;
  }

  function onPointerUp() {
    const state = drag.current;
    const node = sheet.current;
    drag.current = null;
    if (!state || !node) return;
    const velocity = state.dy / Math.max(1, performance.now() - state.startTime);
    node.style.transition = "";
    if (state.dy > node.offsetHeight / 3 || velocity > 0.6) {
      // Hand over to the dialog's own exit animation from where the finger let go.
      close.current?.click();
    } else {
      node.style.transform = "";
    }
  }

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-scrim transition-opacity duration-standard data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
      <DialogPrimitive.Popup
        ref={sheet}
        data-slot="drawer-content"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85dvh] w-full max-w-lg flex-col rounded-t-3xl floating border-b-0 text-popover-foreground outline-none",
          "transition-transform duration-modal ease-modal data-[ending-style]:translate-y-full data-[starting-style]:translate-y-full data-[ending-style]:duration-fast data-[ending-style]:ease-exit",
          "pb-[env(safe-area-inset-bottom)]",
          className,
        )}
        {...props}
      >
        <div
          data-drawer-grip
          className="flex cursor-grab touch-none justify-center pt-3 pb-1 active:cursor-grabbing"
        >
          <span aria-hidden className="h-1 w-10 rounded-full bg-control-border-hover" />
        </div>
        {children}
        <DialogPrimitive.Close ref={close} className="sr-only" tabIndex={-1} aria-hidden>
          Close
        </DialogPrimitive.Close>
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
}

export function DrawerHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-drawer-grip
      data-slot="drawer-header"
      className={cn("grid touch-none gap-1 px-5 pt-2 pb-4", className)}
      {...props}
    />
  );
}

export function DrawerBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-body"
      className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5", className)}
      {...props}
    />
  );
}

export function DrawerFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "flex flex-col gap-2 border-t border-border px-5 py-4 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

export function DrawerTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn("text-title-1-semibold text-foreground", className)}
      {...props}
    />
  );
}

export function DrawerDescription({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn("text-body-2-regular text-muted-foreground", className)}
      {...props}
    />
  );
}
