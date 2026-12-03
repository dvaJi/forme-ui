import type { ComponentProps, ReactNode } from "react";

import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTrigger,
} from "../../components/sidebar/sidebar";
import type { SidebarGroupProps, SidebarItemProps } from "../../components/sidebar/sidebar";
import { cn } from "../../lib/cn";

export { AppShell } from "./app-shell-root";
export type { AppShellProps } from "./app-shell-root";

/*
 * The parts of an app frame, named for an app and built on Sidebar: the nav
 * parts collapse with the rail, and the page parts are plain markup.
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
export function AppSidebarHeader(props: ComponentProps<typeof SidebarHeader>) {
  return <SidebarHeader data-slot="app-sidebar-header" {...props} />;
}

export function AppSidebarNav(props: ComponentProps<typeof SidebarContent>) {
  return <SidebarContent data-slot="app-sidebar-nav" {...props} />;
}

export interface AppSidebarSectionProps extends SidebarGroupProps {}

/** A titled run of nav items. The title fades on the icon rail. */
export function AppSidebarSection(props: AppSidebarSectionProps) {
  return <SidebarGroup data-slot="app-sidebar-section" {...props} />;
}

export interface AppNavItemProps extends SidebarItemProps {}

/**
 * One page in the nav. `active` moves the highlight here; on the icon rail the
 * item is its icon, named by its label and shown in a tooltip.
 */
export function AppNavItem(props: AppNavItemProps) {
  return <SidebarItem {...props} />;
}

/** The account, a usage meter, an upgrade card: whatever sits under the nav. */
export function AppSidebarFooter(props: ComponentProps<typeof SidebarFooter>) {
  return <SidebarFooter data-slot="app-sidebar-footer" {...props} />;
}

/**
 * The bar over the main column. It starts with the button that collapses the
 * sidebar to its icons, or opens it as a sheet on a narrow frame.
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
      <SidebarTrigger className="-ms-2" />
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
