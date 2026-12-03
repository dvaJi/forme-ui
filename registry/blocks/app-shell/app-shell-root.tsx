"use client";

import { Sidebar } from "../../components/sidebar/sidebar";
import type { SidebarProps } from "../../components/sidebar/sidebar";

export interface AppShellProps extends SidebarProps {}

/**
 * The frame of an app: a sidebar and a main column, built on Sidebar.
 *
 * From 48rem of its own width the sidebar is a rail that AppHeader's button
 * collapses to icons; narrower, the same button opens it as a modal sheet.
 * Choosing a link, or anything marked `data-sidebar-close`, closes the sheet.
 * Pass `collapsible="none"` for a sidebar that always stays open.
 *
 * The sidebar is rendered in both places, so keep ids out of it.
 */
export function AppShell({ label = "Navigation", ...props }: AppShellProps) {
  return <Sidebar label={label} {...props} />;
}
