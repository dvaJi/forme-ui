import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "trace",
  title: "Trace",
  description:
    "The steps an agent takes, one line each: reasoning, tool calls, sources, plans and subagent runs. Every line has an icon, a title, a description and a status, sweeps while running, and can open its output, link away, open a dialog, or nest a whole Trace.",
  category: "data-display",
  tier: "free",
  keywords: [
    "trace",
    "agent",
    "steps",
    "tool call",
    "reasoning",
    "chain of thought",
    "ai sdk",
    "subagent",
    "timeline",
    "ai",
  ],
  entry: "./trace.tsx",
  registryDependencies: ["forme-foundation"],
  examples: [
    {
      name: "overlay",
      title: "Lines that open a dialog",
      description:
        "TraceRow asChild around a dialog trigger: a source opens its page in a dialog instead of expanding in place.",
    },
    {
      name: "ai-sdk",
      title: "From AI SDK message parts",
      description:
        "One switch turns reasoning, tool and source parts from useChat into Trace lines, status included.",
    },
  ],
} satisfies FormeMetadata;
