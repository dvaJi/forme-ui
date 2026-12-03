"use client";

import { FileText, Hash, Star } from "lucide-react";
import { useState } from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTrigger,
} from "../sidebar";

const docs = [
  { id: "roadmap", label: "Q3 roadmap", icon: <FileText /> },
  { id: "launch", label: "Launch checklist", icon: <FileText /> },
  { id: "retro", label: "Sprint retro", icon: <FileText /> },
];

const channels = ["design", "engineering", "launch"];

export function OffcanvasExample() {
  const [current, setCurrent] = useState("roadmap");
  const doc = docs.find((entry) => entry.id === current);

  return (
    <div className="w-full overflow-hidden rounded-xl border border-border">
      <Sidebar
        className="h-[28rem]"
        collapsible="offcanvas"
        label="Documents"
        sidebar={
          <>
            <SidebarHeader className="text-body-medium text-foreground">Notes</SidebarHeader>
            <SidebarContent aria-label="Documents">
              <SidebarGroup title="Pinned">
                {docs.map((entry) => (
                  <SidebarItem
                    key={entry.id}
                    icon={entry.icon}
                    active={entry.id === current}
                    onClick={() => setCurrent(entry.id)}
                  >
                    {entry.label}
                  </SidebarItem>
                ))}
              </SidebarGroup>
              <SidebarGroup title="Channels">
                {channels.map((name) => (
                  <SidebarItem
                    key={name}
                    icon={<Hash />}
                    active={name === current}
                    onClick={() => setCurrent(name)}
                  >
                    {name}
                  </SidebarItem>
                ))}
                <SidebarItem icon={<Star />}>Starred</SidebarItem>
              </SidebarGroup>
            </SidebarContent>
          </>
        }
      >
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
          <SidebarTrigger />
          <span className="truncate text-body-medium text-foreground">
            {doc?.label ?? `#${current}`}
          </span>
        </header>
        <article className="min-h-0 flex-1 overflow-y-auto p-6">
          <div className="mx-auto flex max-w-xl flex-col gap-2.5" aria-hidden>
            {[92, 100, 84, 96, 70, 100, 88].map((width, index) => (
              // Placeholder lines: the position is the identity.
              // oxlint-disable-next-line react/no-array-index-key
              <div key={index} className="h-3 rounded-sm bg-muted" style={{ width: `${width}%` }} />
            ))}
          </div>
        </article>
      </Sidebar>
    </div>
  );
}
