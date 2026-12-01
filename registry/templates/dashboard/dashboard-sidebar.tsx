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
import { cn } from "../../lib/cn";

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

const navItem =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-body-medium text-muted-foreground hover:bg-accent hover:text-foreground";

const groupLabel = "px-2.5 pb-1.5 pt-2 text-caption-2-medium text-text-tertiary";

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
 * The navigation column. Rendered twice by the dashboard — as the fixed sidebar
 * on a wide container, and inside the drawer on a narrow one — so it holds no
 * state of its own: the page, the workspace and the user all come from above.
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
    <div className="flex h-full min-h-0 flex-col">
      <div className="p-3 pb-2">
        <Dropdown>
          <DropdownTrigger className="h-auto w-full justify-start gap-2.5 border-transparent bg-none p-1.5 hover:bg-accent">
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
      </div>

      <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        <p className={groupLabel}>Workspace</p>
        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={page === item.id ? "page" : undefined}
            onClick={() => onNavigate(item.id)}
            className={cn(navItem, page === item.id && "bg-brand-subtle text-brand-strong")}
          >
            <item.icon aria-hidden className="size-4 shrink-0" />
            <span className="flex-1 text-start">{item.label}</span>
            {item.id === "invoices" && pending > 0 ? (
              <Badge size="sm" variant="warning" aria-label={`${pending} pending`}>
                {pending}
              </Badge>
            ) : null}
          </button>
        ))}

        <p className={cn(groupLabel, "pt-5")}>General</p>
        <button
          type="button"
          aria-current={page === "settings" ? "page" : undefined}
          onClick={() => onNavigate("settings")}
          className={cn(navItem, page === "settings" && "bg-brand-subtle text-brand-strong")}
        >
          <Settings aria-hidden className="size-4 shrink-0" />
          Settings
        </button>
      </nav>

      <div className="grid gap-2 p-3">
        <div className="well rounded-xl bg-muted p-3.5">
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
          <DropdownTrigger className="h-auto w-full justify-start gap-2.5 border-transparent bg-none p-1.5 hover:bg-accent">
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
      </div>
    </div>
  );
}
