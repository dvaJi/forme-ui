"use client";

import { Poll } from "./poll";

export function PollDemo() {
  return (
    <div className="flex w-full flex-wrap items-start justify-center gap-6">
      <Poll
        question="What should we build next?"
        description="One vote. The results show once you have voted."
        options={[
          { id: "dark", label: "Scheduled dark mode", description: "Follow the time of day" },
          { id: "offline", label: "Offline drafts", description: "Write without a connection" },
          { id: "export", label: "CSV export", description: "Every table, one click" },
        ]}
        votes={{ dark: 128, offline: 214, export: 96 }}
        onVote={() => new Promise((resolve) => setTimeout(resolve, 600))}
      />
      <Poll
        multiple
        question="Which integrations do you use?"
        options={[
          { id: "slack", label: "Slack" },
          { id: "linear", label: "Linear" },
          { id: "github", label: "GitHub" },
          { id: "notion", label: "Notion" },
        ]}
        votes={{ slack: 61, linear: 38, github: 77, notion: 24 }}
        defaultValue={["github", "linear"]}
        defaultVoted
      />
    </div>
  );
}
