"use client";

import { useEffect, useRef } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface AppShellProps extends ComponentProps<"div"> {
  /** The navigation, shown as a column on wide screens and a sheet on narrow ones. */
  sidebar: ReactNode;
}

/**
 * The frame of an app: a sidebar and a main column.
 *
 * Below the `lg` breakpoint the sidebar becomes a sheet in a native modal
 * `<dialog>`, so focus is trapped, Escape closes it and the page behind is
 * inert, all from the platform. It opens from any element marked
 * `data-app-shell-menu` — AppHeader's menu button is one — found by a single
 * click listener on the shell, so the header needs no context and stays a
 * server component. Choosing a link, tapping the backdrop or widening the
 * window past `lg` closes it.
 *
 * The sidebar is rendered in both places, so keep ids out of it.
 */
export function AppShell({ sidebar, className, children, onClick, ...props }: AppShellProps) {
  const sheet = useRef<HTMLDialogElement>(null);

  // A sheet left open while the window widens would keep the page inert
  // behind a dialog that `lg:hidden` has hidden.
  useEffect(() => {
    const wide = matchMedia("(min-width: 64rem)");
    const close = () => {
      if (wide.matches) sheet.current?.close();
    };
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  return (
    // Delegation, not interaction: the click is a real button's, bubbling up.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      data-slot="app-shell"
      onClick={(event) => {
        onClick?.(event);
        if ((event.target as Element).closest("[data-app-shell-menu]")) sheet.current?.showModal();
      }}
      className={cn("flex h-dvh min-h-0 w-full bg-background text-foreground", className)}
      {...props}
    >
      <aside className="hidden w-60 shrink-0 flex-col border-e border-border lg:flex">
        {sidebar}
      </aside>

      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={sheet}
        aria-label="Navigation"
        onClick={(event) => {
          // The sheet's content fills it, so a click on the dialog itself is
          // a click on the backdrop.
          const target = event.target as Element;
          if (target === event.currentTarget || target.closest("a, [data-app-shell-close]")) {
            event.currentTarget.close();
          }
        }}
        className={cn(
          "fixed inset-y-0 start-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] border-e border-border bg-background p-0 text-foreground lg:hidden",
          "-translate-x-full open:translate-x-0 starting:open:-translate-x-full rtl:translate-x-full rtl:open:translate-x-0 rtl:starting:open:translate-x-full",
          "transition-[translate,overlay,display] transition-discrete duration-enter ease-entrance not-open:duration-fast not-open:ease-exit",
          "backdrop:bg-scrim backdrop:opacity-0 open:backdrop:opacity-100 starting:open:backdrop:opacity-0 backdrop:transition-[opacity,overlay,display] backdrop:transition-discrete backdrop:duration-enter",
        )}
      >
        <div className="flex h-full flex-col">{sidebar}</div>
      </dialog>

      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
