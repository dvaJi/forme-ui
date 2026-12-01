import { GitCommitHorizontal, Rocket } from "lucide-react";

import { Timeline, TimelineItem } from "./timeline";

export function TimelineDemo() {
  return (
    <Timeline className="w-full max-w-md">
      <TimelineItem title="Deployed to production" time="2m ago" marker={<Rocket />}>
        <span className="font-mono">forme-web@a41c9e2</span> is serving 100% of traffic.
      </TimelineItem>
      <TimelineItem title="Checks passed" time="6m ago" tone="success">
        Lint, types, registry and leak guard.
      </TimelineItem>
      <TimelineItem title="Lin pushed 3 commits" time="9m ago" marker={<GitCommitHorizontal />}>
        Add the calendar and the data table.
      </TimelineItem>
      <TimelineItem title="Preview build failed" time="1h ago" tone="destructive">
        Type error in <span className="font-mono">stat.tsx</span>, fixed in the next push.
      </TimelineItem>
    </Timeline>
  );
}
