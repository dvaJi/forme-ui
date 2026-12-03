"use client";

import {
  Bot,
  ChartColumn,
  Check,
  ChevronsUpDown,
  LayoutGrid,
  LogOut,
  ReceiptText,
  Settings,
  UserRound,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Avatar, AvatarFallback, avatarInitials } from "../../components/avatar/avatar";
import { Badge } from "../../components/badge/badge";
import {
  Dropdown,
  DropdownContent,
  DropdownGroup,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "../../components/dropdown/dropdown";
import { Progress } from "../../components/progress/progress";
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
} from "../../components/sidebar/sidebar";

export type DashboardPage =
  | "overview"
  | "analytics"
  | "customers"
  | "invoices"
  | "agents"
  | "settings";

export const NAV: readonly { id: DashboardPage; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "analytics", label: "Analytics", icon: ChartColumn },
  { id: "customers", label: "Customers", icon: Users },
  { id: "invoices", label: "Invoices", icon: ReceiptText },
  { id: "agents", label: "Agents", icon: Bot },
];

export interface DashboardSidebarProps {
  workspaces: readonly string[];
  workspace: string;
  onWorkspaceChange: (workspace: string) => void;
  user: { name: string; email: string };
  page: DashboardPage;
  onNavigate: (page: DashboardPage) => void;
  /** Invoices still waiting on payment, shown as a count beside the nav row. */
  pending: number;
  usage: { used: number; limit: number };
  /** Anything that leaves the dashboard: the plan page, the profile, sign out. */
  onAction: (message: string) => void;
}

/**
 * The navigation column, made of Sidebar parts. Rendered twice by Sidebar — as
 * the rail on a wide container and inside the sheet on a narrow one — so it
 * holds no state of its own: the page, the workspace and the user all come
 * from above. On the icon rail the switchers show only their avatars and the
 * credits card fades out.
 */
export function DashboardSidebar({
  workspaces,
  workspace,
  onWorkspaceChange,
  user,
  page,
  onNavigate,
  pending,
  usage,
  onAction,
}: DashboardSidebarProps) {
  return (
    <>
      <SidebarHeader className="px-2">
        <Dropdown>
          <DropdownTrigger className="h-auto w-full justify-start gap-2.5 border-transparent bg-none p-1 hover:bg-accent">
            <span className="grid size-8 shrink-0 place-items-center rounded-md bg-button-primary text-primary-foreground">
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                className="size-4 fill-none stroke-current stroke-[1.7]"
              >
                <path
                  d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="grid min-w-0 flex-1 text-start">
              <span className="truncate text-body-medium text-foreground">{workspace}</span>
              <span className="text-caption-2-regular text-muted-foreground">Business plan</span>
            </span>
            <ChevronsUpDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          </DropdownTrigger>
          <DropdownContent className="w-56">
            {/* A label names a group: Base UI requires the group around it. */}
            <DropdownGroup>
              <DropdownLabel>Workspaces</DropdownLabel>
              {workspaces.map((name) => (
                <DropdownItem key={name} onClick={() => onWorkspaceChange(name)}>
                  <span className="flex-1 truncate">{name}</span>
                  {name === workspace ? (
                    <Check aria-label="Current workspace" className="size-4 text-brand-strong" />
                  ) : null}
                </DropdownItem>
              ))}
            </DropdownGroup>
          </DropdownContent>
        </Dropdown>
      </SidebarHeader>

      <SidebarContent className="pb-4">
        <SidebarGroup title="Workspace">
          {NAV.map((item) => (
            <SidebarItem
              key={item.id}
              icon={<item.icon />}
              active={page === item.id}
              onClick={() => onNavigate(item.id)}
              badge={
                item.id === "invoices" && pending > 0 ? (
                  <Badge size="sm" variant="warning" aria-label={`${pending} pending`}>
                    {pending}
                  </Badge>
                ) : undefined
              }
            >
              {item.label}
            </SidebarItem>
          ))}
        </SidebarGroup>

        <SidebarGroup title="General">
          <SidebarItem
            icon={<Settings />}
            active={page === "settings"}
            onClick={() => onNavigate("settings")}
          >
            Settings
          </SidebarItem>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="grid gap-2 border-t-0">
        {/* Kept in place but faded on the icon rail, so the account below does
            not jump as the rail narrows. */}
        <div className="well rounded-xl bg-muted p-3.5 transition-[opacity,visibility] duration-fast ease-exit group-data-[state=collapsed]/sidebar:invisible group-data-[state=collapsed]/sidebar:opacity-0">
          <Progress
            label="Credits"
            value={usage.used}
            max={usage.limit}
            getAriaValueText={() =>
              `${usage.used.toLocaleString("en-US")} of ${usage.limit.toLocaleString("en-US")} credits`
            }
          />
          <p className="mt-2 text-caption-1-regular text-muted-foreground tnum">
            {usage.used.toLocaleString("en-US")} of {usage.limit.toLocaleString("en-US")} ·{" "}
            <button
              type="button"
              onClick={() => onAction("Opening plans…")}
              className="cursor-pointer text-caption-1-medium text-brand-strong hover:underline"
            >
              Upgrade
            </button>
          </p>
        </div>

        <Dropdown>
          <DropdownTrigger className="h-auto w-full justify-start gap-2.5 border-transparent bg-none p-1 hover:bg-accent">
            <Avatar size="sm">
              <AvatarFallback>{avatarInitials(user.name)}</AvatarFallback>
            </Avatar>
            <span className="grid min-w-0 flex-1 text-start">
              <span className="truncate text-body-2-medium text-foreground">{user.name}</span>
              <span className="truncate text-caption-2-regular text-muted-foreground">
                {user.email}
              </span>
            </span>
            <ChevronsUpDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          </DropdownTrigger>
          <DropdownContent side="top" className="w-56">
            <DropdownItem onClick={() => onAction("Opening your profile…")}>
              <UserRound aria-hidden className="size-4" />
              Profile
            </DropdownItem>
            <DropdownItem onClick={() => onNavigate("settings")}>
              <Settings aria-hidden className="size-4" />
              Settings
            </DropdownItem>
            <DropdownSeparator />
            <DropdownItem destructive onClick={() => onAction("Signed out. See you soon.")}>
              <LogOut aria-hidden className="size-4" />
              Sign out
            </DropdownItem>
          </DropdownContent>
        </Dropdown>
      </SidebarFooter>
    </>
  );
}
