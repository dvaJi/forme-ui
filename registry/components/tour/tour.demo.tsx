"use client";

import { Plus, Search, UserPlus } from "lucide-react";
import { useRef } from "react";

import { Button } from "../button/button";
import { Tour, TourTrigger } from "./tour";
import type { TourStep } from "./tour";

const activity = [
  { who: "Ana Ruiz", what: "moved Billing revamp to Review", when: "2m" },
  { who: "Kofi Mensah", what: "commented on Onboarding v3", when: "18m" },
  { who: "Lea Novak", what: "closed 4 issues in Mobile app", when: "1h" },
];

export function TourDemo() {
  const search = useRef<HTMLLabelElement>(null);
  const create = useRef<HTMLDivElement>(null);
  const feed = useRef<HTMLUListElement>(null);
  const invite = useRef<HTMLDivElement>(null);

  const steps: TourStep[] = [
    {
      title: "Welcome to Northwind",
      description: "A thirty-second look at where things live. Arrow keys work too.",
    },
    {
      target: search,
      title: "Find anything",
      description: "Projects, people and files, all from one field.",
      align: "start",
    },
    {
      target: create,
      title: "Start a project",
      description: "Pick a template or begin blank; you can invite people later.",
      align: "end",
      // The ref is on a wrapper (Button does not take one), so give the
      // spotlight the button's radius plus the padding.
      radius: 12,
    },
    {
      target: feed,
      title: "Keep up with the team",
      description: "Everything that changed since you last looked, newest first.",
      side: "top",
    },
    {
      target: invite,
      title: "Bring people in",
      description: "Invite by email. They see only the projects you share.",
      side: "top",
      align: "end",
      radius: 12,
    },
  ];

  return (
    <div className="grid w-full max-w-xl gap-4 rounded-3xl border border-border bg-card p-4 lit edge">
      <div className="flex items-center gap-2">
        <label
          ref={search}
          className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-md border border-control-border bg-background px-2.5 well"
        >
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className="sr-only">Search</span>
          <input
            placeholder="Search projects"
            className="min-w-0 flex-1 bg-transparent text-body-regular outline-none placeholder:text-muted-foreground"
          />
        </label>
        <div ref={create} className="flex shrink-0">
          <Button variant="primary" size="small" leadingIcon={Plus}>
            New project
          </Button>
        </div>
      </div>

      <ul ref={feed} className="grid gap-1 rounded-xl border border-border bg-background p-1">
        {activity.map((item) => (
          <li
            key={item.who}
            className="flex items-baseline justify-between gap-3 rounded-md px-2.5 py-2"
          >
            <p className="min-w-0 truncate text-body-regular text-muted-foreground">
              <span className="text-body-medium text-foreground">{item.who}</span> {item.what}
            </p>
            <span className="shrink-0 text-caption-1-regular text-muted-foreground tnum">
              {item.when}
            </span>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between gap-2">
        <Tour steps={steps}>
          <TourTrigger asChild>
            <Button variant="ghost" size="small">
              Take the tour
            </Button>
          </TourTrigger>
        </Tour>
        <div ref={invite} className="flex">
          <Button variant="secondary" size="small" leadingIcon={UserPlus}>
            Invite
          </Button>
        </div>
      </div>
    </div>
  );
}
