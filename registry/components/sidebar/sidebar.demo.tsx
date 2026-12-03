"use client";

import { Bot, ChartColumn, Folder, Inbox, LayoutGrid, Settings, Users } from "lucide-react";
import { useState } from "react";
import type { MouseEvent } from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarSub,
  SidebarSubItem,
  SidebarTrigger,
} from "./sidebar";

const pages = [
  { id: "overview", label: "Overview", icon: <LayoutGrid /> },
  { id: "inbox", label: "Inbox", icon: <Inbox />, badge: 4 },
  { id: "analytics", label: "Analytics", icon: <ChartColumn /> },
  { id: "customers", label: "Customers", icon: <Users /> },
  { id: "agents", label: "Agents", icon: <Bot /> },
];

const projects = ["Atlas", "Beacon", "Cobalt"];

const titles: Record<string, string> = {
  ...Object.fromEntries(pages.map((entry) => [entry.id, entry.label])),
  ...Object.fromEntries(projects.map((name) => [name, name])),
  settings: "Settings",
};

export function SidebarDemo() {
  const [page, setPage] = useState("overview");

  // The demo has no router: links switch the page in place.
  const go = (id: string) => (event: MouseEvent) => {
    event.preventDefault();
    setPage(id);
  };

  return (
    <div className="w-full overflow-hidden rounded-xl border border-border">
      <Sidebar
        className="h-[36rem]"
        shortcut
        sidebar={
          <>
            <SidebarHeader>
              <span className="grid size-8 shrink-0 place-items-center rounded-md bg-mark text-caption-1-semibold text-primary-foreground">
                A
              </span>
              <span className="truncate text-body-medium text-foreground">Acme Inc</span>
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup title="Workspace">
                {pages.map((entry) => (
                  <SidebarItem
                    key={entry.id}
                    href={`#${entry.id}`}
                    icon={entry.icon}
                    badge={entry.badge}
                    active={entry.id === page}
                    onClick={go(entry.id)}
                  >
                    {entry.label}
                  </SidebarItem>
                ))}
                <SidebarSub label="Projects" icon={<Folder />} defaultOpen>
                  {projects.map((name) => (
                    <SidebarSubItem
                      key={name}
                      href={`#${name}`}
                      active={name === page}
                      onClick={go(name)}
                    >
                      {name}
                    </SidebarSubItem>
                  ))}
                </SidebarSub>
              </SidebarGroup>
              <SidebarGroup title="General">
                <SidebarItem
                  href="#settings"
                  icon={<Settings />}
                  active={page === "settings"}
                  onClick={go("settings")}
                >
                  Settings
                </SidebarItem>
              </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
              <div className="flex items-center gap-2.5 p-1">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-subtle text-caption-1-medium text-brand-strong">
                  AK
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-body-2-medium text-foreground">Ada Kim</span>
                  <span className="block truncate text-caption-1-regular text-muted-foreground">
                    ada@acme.com
                  </span>
                </span>
              </div>
            </SidebarFooter>
          </>
        }
      >
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-3">
          <SidebarTrigger />
          <span className="text-body-medium text-foreground">{titles[page]}</span>
          <span className="ms-auto hidden text-caption-1-regular text-muted-foreground sm:inline">
            Ctrl B toggles the rail
          </span>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto p-6">
          <div className="grid gap-3 sm:grid-cols-3">
            {["Revenue", "Active users", "Churn"].map((name) => (
              <div key={name} className="h-24 rounded-xl bg-muted" aria-hidden />
            ))}
          </div>
          <div className="mt-3 h-64 rounded-xl bg-muted" aria-hidden />
        </main>
      </Sidebar>
    </div>
  );
}
