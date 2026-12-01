"use client";

import { useEffect, useState } from "react";

import { TaskList } from "./task-list";
import type { Task, TaskStatus } from "./task-list";

const plan = [
  { id: "1", title: "Read the billing schema", detail: "packages/db/schema.ts" },
  { id: "2", title: "Find the Forme components to use", detail: "data-table, stat, toast" },
  { id: "3", title: "Write the invoices page", detail: "app/billing/invoices/page.tsx" },
  { id: "4", title: "Add the export action", detail: "Not needed: the table already exports" },
  { id: "5", title: "Run the type check" },
];

const TICKS_PER_TASK = 4;

// A pretend agent: a tick every 300ms, four to a task, then the run restarts.
// The third task reports its progress; the fourth is dropped from the plan.
export function TaskListDemo() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () => setTick((current) => (current > (plan.length + 1) * TICKS_PER_TASK ? 0 : current + 1)),
      300,
    );
    return () => clearInterval(timer);
  }, []);

  const step = Math.floor(tick / TICKS_PER_TASK);
  const tasks: Task[] = plan.map((task, index) => {
    let status: TaskStatus = index < step ? "done" : index === step ? "running" : "pending";
    if (index === 3 && index <= step) status = "cancelled";
    const progress =
      index === 2 && status === "running" ? ((tick % TICKS_PER_TASK) + 1) * 25 : undefined;
    return { ...task, status, progress };
  });

  return <TaskList className="w-full max-w-md" title="Building the invoices page" tasks={tasks} />;
}
