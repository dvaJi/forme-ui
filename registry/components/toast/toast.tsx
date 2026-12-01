"use client";

import { Toast } from "@base-ui/react/toast";
import type { ToastManagerAddOptions, ToastObject } from "@base-ui/react/toast";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";

/**
 * One manager for the whole app, created at module scope.
 *
 * That is what lets `toast.success("Saved")` be called from an event handler
 * anywhere — a form action's callback, a store, a fetch wrapper — without a hook
 * and without threading a context through the tree. `<Toaster />` subscribes to
 * it once, at the root.
 */
const manager = Toast.createToastManager();

export type ToastType = "success" | "error" | "warning" | "info" | "loading";

export interface ToastOptions extends Omit<
  ToastManagerAddOptions<object>,
  "title" | "type" | "actionProps"
> {
  /** One button inside the toast. Undo is the case it exists for. */
  action?: { label: string; onClick: () => void };
}

function show(type: ToastType | undefined, title: ReactNode, options: ToastOptions = {}) {
  const { action, ...rest } = options;
  return manager.add({
    title,
    type,
    // An error interrupts a screen reader; everything else is announced politely.
    priority: type === "error" ? "high" : "low",
    ...rest,
    actionProps: action ? { children: action.label, onClick: action.onClick } : undefined,
  });
}

/**
 * Fire a toast from anywhere. Returns its id, for `toast.dismiss` or `toast.update`.
 *
 * ```ts
 * toast("Link copied");
 * toast.success("Invoice sent", { description: "acme@example.com" });
 * toast.error("Payment failed", { action: { label: "Retry", onClick: retry } });
 * toast.promise(save(), { loading: "Saving…", success: "Saved", error: "Could not save" });
 * ```
 */
export const toast = Object.assign(
  (title: ReactNode, options?: ToastOptions) => show(undefined, title, options),
  {
    success: (title: ReactNode, options?: ToastOptions) => show("success", title, options),
    error: (title: ReactNode, options?: ToastOptions) => show("error", title, options),
    warning: (title: ReactNode, options?: ToastOptions) => show("warning", title, options),
    info: (title: ReactNode, options?: ToastOptions) => show("info", title, options),
    promise: manager.promise,
    update: manager.update,
    dismiss: manager.close,
  },
);

export interface ToasterProps {
  /** How many stay visible. Older ones are pushed out. */
  limit?: number;
  /** Default lifetime in ms. `0` keeps toasts until dismissed. */
  timeout?: number;
  className?: string;
}

/**
 * Render once, near the root of the app. Toasts appear bottom-right.
 *
 * Stacked, they fan behind the newest one; hovered or focused, the stack expands
 * so every toast can be read and reached. Swipe down or right to dismiss.
 */
export function Toaster({ limit = 3, timeout = 5000, className }: ToasterProps) {
  return (
    <Toast.Provider toastManager={manager} limit={limit} timeout={timeout}>
      <Toast.Portal>
        <Toast.Viewport
          data-slot="toaster"
          className={cn(
            "fixed right-4 bottom-4 z-[100] w-[calc(100%-2rem)] outline-none sm:right-6 sm:bottom-6 sm:w-[22rem]",
            className,
          )}
        >
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

function ToastList() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((item) => <ToastCard key={item.id} toast={item} />);
}

/**
 * The stacking is all custom properties Base UI writes on each toast:
 * `--toast-index`, its measured `--toast-height`, its `--toast-offset-y` once
 * expanded, and the swipe deltas. The classes below turn those into a transform,
 * so the stack is one CSS transition and never a layout pass.
 *
 * Collapsed, every toast takes the height of the front one and scales down 10%
 * per step back, peeking out by 12px. Expanded, each takes its own height and
 * moves to its real offset.
 */
const stack = cn(
  "[--gap:0.625rem] [--peek:0.75rem]",
  "[--scale:calc(max(0,1-(var(--toast-index)*0.08)))] [--shrink:calc(1-var(--scale))]",
  "[--height:var(--toast-frontmost-height,var(--toast-height))]",
  "[--offset-y:calc(var(--toast-offset-y)*-1+var(--toast-index)*var(--gap)*-1+var(--toast-swipe-movement-y))]",
  "absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom select-none",
  "h-(--height) data-[expanded]:h-(--toast-height)",
  "[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-var(--toast-index)*var(--peek)-var(--shrink)*var(--height)))_scale(var(--scale))]",
  "data-[expanded]:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
  "data-[starting-style]:[transform:translateY(150%)]",
  "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]",
  "data-[ending-style]:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
  "data-[ending-style]:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
  "data-[ending-style]:opacity-0 data-[limited]:opacity-0",
  // Bridges the gap between expanded toasts, so moving the pointer from one to
  // the next does not leave the stack and collapse it under the cursor.
  "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
  "[transition:transform_500ms_var(--ease-entrance),opacity_500ms,height_150ms]",
);

function ToastCard({ toast: item }: { toast: ToastObject<object> }) {
  return (
    <Toast.Root
      toast={item}
      data-slot="toast"
      className={cn(stack, "rounded-2xl floating bg-clip-padding text-popover-foreground")}
    >
      <Toast.Content className="flex h-full items-start gap-3 overflow-hidden p-3.5 transition-opacity duration-standard data-[behind]:pointer-events-none data-[behind]:opacity-0 data-[expanded]:pointer-events-auto data-[expanded]:opacity-100">
        <TypeIcon type={item.type} />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <Toast.Title className="text-body-medium text-foreground" />
          <Toast.Description className="text-body-2-regular text-muted-foreground" />
        </div>
        {item.actionProps ? (
          <Toast.Action className="h-7 shrink-0 cursor-pointer rounded-md border border-button-secondary bg-button-secondary px-2.5 text-caption-1-semibold text-foreground hover:border-control-border-hover/60 active:border-control-border-active/40" />
        ) : null}
        <Toast.Close
          aria-label="Dismiss"
          className="-me-1 -mt-1 grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <svg viewBox="0 0 16 16" aria-hidden className="size-3.5">
            <path
              d="m4.5 4.5 7 7m0-7-7 7"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </Toast.Close>
      </Toast.Content>
    </Toast.Root>
  );
}

const iconTone: Record<string, string> = {
  success: "text-success",
  error: "text-destructive",
  warning: "text-warning",
  info: "text-brand",
  loading: "text-muted-foreground",
};

function TypeIcon({ type }: { type: string | undefined }) {
  if (!type || !(type in iconTone)) return null;

  const props = {
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: cn("mt-0.5 size-4 shrink-0", iconTone[type], type === "loading" && "animate-spin"),
  };

  switch (type) {
    case "success":
      return (
        <svg {...props}>
          <circle cx="8" cy="8" r="6.25" />
          <path d="m5.5 8.25 1.75 1.75 3.25-3.5" />
        </svg>
      );
    case "error":
      return (
        <svg {...props}>
          <circle cx="8" cy="8" r="6.25" />
          <path d="M8 4.75v3.75M8 11.1v.01" />
        </svg>
      );
    case "warning":
      return (
        <svg {...props}>
          <path d="M7.13 2.5a1 1 0 0 1 1.74 0l5.2 9.25a1 1 0 0 1-.87 1.5H2.8a1 1 0 0 1-.87-1.5Z" />
          <path d="M8 6.25v2.75M8 11.1v.01" />
        </svg>
      );
    case "loading":
      return (
        <svg {...props}>
          <circle cx="8" cy="8" r="6.25" strokeOpacity="0.25" />
          <path d="M14.25 8A6.25 6.25 0 0 0 8 1.75" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="8" cy="8" r="6.25" />
          <path d="M8 7.25v3.75M8 4.9v.01" />
        </svg>
      );
  }
}
