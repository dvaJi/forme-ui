import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "task-list",
  title: "Task List",
  description:
    "An agent's plan and its progress: pending, running, done and failed tasks with a progress bar and a count. Built on Trace and stateless, so you pass the current tasks on each update, and each status is written out for screen readers.",
  category: "feedback",
  tier: "free",
  keywords: ["task list", "agent progress", "todo", "ai agent", "plan", "checklist", "progress"],
  entry: "./task-list.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
