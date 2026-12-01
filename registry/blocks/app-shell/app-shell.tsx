import { Menu } from "lucide-react";
import type { ComponentProps, ElementType, ReactNode } from "react";

import { cn } from "../../lib/cn";

export { AppShell } from "./app-shell-root";
export type { AppShellProps } from "./app-shell-root";

/*
 * The parts of an app frame. Only AppShell itself is a client component; these
 * are plain markup, so a page assembled from them stays on the server.
 *
 *   <AppShell sidebar={<>
 *     <AppSidebarHeader>…brand</AppSidebarHeader>
 *     <AppSidebarNav>
 *       <AppSidebarSection title="Workspace">
 *         <AppNavItem href="/" icon={<Home />} active>Overview</AppNavItem>
 *       </AppSidebarSection>
 *     </AppSidebarNav>
 *     <AppSidebarFooter>…account</AppSidebarFooter>
 *   </>}>
 *     <AppHeader>…breadcrumb, search, actions</AppHeader>
 *     <AppContent>
 *       <AppPageHeader title="Overview" actions={…} />
 *       …
 *     </AppContent>
 *   </AppShell>
 */

/** The brand or workspace switcher at the top of the sidebar, level with the header. */
export function AppSidebarHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="app-sidebar-header"
      className={cn("flex h-14 shrink-0 items-center gap-2.5 px-4", className)}
      {...props}
    />
  );
}

export function AppSidebarNav({
  className,
  "aria-label": label = "Main",
  ...props
}: ComponentProps<"nav">) {
  return (
    <nav
      data-slot="app-sidebar-nav"
      aria-label={label}
      className={cn("flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-3 py-2", className)}
      {...props}
    />
  );
}

export interface AppSidebarSectionProps extends Omit<ComponentProps<"div">, "title"> {
  title?: ReactNode;
}

/** A titled run of nav items. */
export function AppSidebarSection({
  title,
  className,
  children,
  ...props
}: AppSidebarSectionProps) {
  return (
    <div
      data-slot="app-sidebar-section"
      className={cn("flex flex-col gap-1", className)}
      {...props}
    >
      {title ? <p className="px-2.5 text-caption-2-semibold text-text-tertiary">{title}</p> : null}
      <ul className="flex flex-col gap-0.5">{children}</ul>
    </div>
  );
}

export interface AppNavItemProps extends ComponentProps<"a"> {
  /** The page this item is for is the one on screen. */
  active?: boolean;
  icon?: ReactNode;
  /** A count on the right: unread, open, new. */
  badge?: ReactNode;
  /** The link component, e.g. Next's `Link`. A plain `<a>` by default. */
  as?: ElementType;
}

export function AppNavItem({
  active,
  icon,
  badge,
  as: Link = "a",
  className,
  children,
  ...props
}: AppNavItemProps) {
  return (
    <li>
      <Link
        data-slot="app-nav-item"
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-body-medium text-muted-foreground no-underline hover:bg-accent hover:text-foreground",
          "aria-[current=page]:bg-brand-subtle aria-[current=page]:text-brand-strong",
          "[&_svg]:size-4 [&_svg]:shrink-0",
          className,
        )}
        {...props}
      >
        {icon}
        <span className="min-w-0 flex-1 truncate">{children}</span>
        {badge !== undefined ? (
          <span className="rounded-full bg-muted px-1.5 text-caption-2-semibold text-muted-foreground tnum">
            {badge}
          </span>
        ) : null}
      </Link>
    </li>
  );
}

/** The account, a usage meter, an upgrade card: whatever sits under the nav. */
export function AppSidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="app-sidebar-footer"
      className={cn("shrink-0 border-t border-border p-3", className)}
      {...props}
    />
  );
}

/**
 * The bar over the main column. On narrow screens it starts with the button
 * that opens the sidebar sheet.
 */
export function AppHeader({ className, children, ...props }: ComponentProps<"header">) {
  return (
    <header
      data-slot="app-header"
      className={cn(
        "flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-4 sm:px-6",
        className,
      )}
      {...props}
    >
      <button
        type="button"
        data-app-shell-menu
        aria-label="Open navigation"
        aria-haspopup="dialog"
        className="-ms-2 grid size-9 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground lg:hidden"
      >
        <Menu aria-hidden className="size-4" />
      </button>
      {children}
    </header>
  );
}

/** The scrolling page area, with the content held to a readable width. */
export function AppContent({ className, children, ...props }: ComponentProps<"main">) {
  return (
    <main data-slot="app-content" className="min-h-0 flex-1 overflow-y-auto" {...props}>
      <div className={cn("mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6", className)}>
        {children}
      </div>
    </main>
  );
}

export interface AppPageHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Buttons on the right, wrapping under the title on narrow screens. */
  actions?: ReactNode;
}

export function AppPageHeader({
  title,
  description,
  actions,
  className,
  ...props
}: AppPageHeaderProps) {
  return (
    <div
      data-slot="app-page-header"
      className={cn("flex flex-wrap items-end justify-between gap-3", className)}
      {...props}
    >
      <div className="min-w-0">
        <h1 className="text-headline-semibold text-foreground">{title}</h1>
        {description ? (
          <p className="mt-1 text-body-2-regular text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
