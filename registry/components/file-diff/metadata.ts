import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "file-diff",
  title: "File Diff",
  description:
    "A change to one file as an agent applies it: path, counts and a proportion bar in the header, highlighted added and removed lines below, following the newest line while it streams and folding away when done.",
  category: "data-display",
  tier: "free",
  keywords: ["diff", "code review", "changes", "patch", "agent", "streaming", "git"],
  entry: "./file-diff.tsx",
  registryDependencies: ["forme-foundation"],
  examples: [
    {
      name: "changeset",
      title: "Changeset to review",
      description:
        "An agent's change across several files with the totals up top, the first file open, and keep or discard for the lot.",
    },
    {
      name: "new-file",
      title: "New file",
      description:
        "A file written from nothing: every line added as it streams in, then folded to its header once it is done.",
    },
    {
      name: "deleted-file",
      title: "Deleted file",
      description:
        "A file removed outright, every line on the old side, with a sentence above saying why.",
    },
  ],
  usage: `import { FileDiff } from "@/components/forme/file-diff/file-diff";

<FileDiff
  file="billing/invoices.ts"
  language="ts"
  lines={[
    { type: "removed", oldLine: 13, content: "  return plan.price;" },
    { type: "added", newLine: 13, content: "  return prorate(plan, days);" },
  ]}
/>`,
  guidance: {
    use: ["A change an agent made, or is making, to one file."],
    avoid: [
      "New files with no previous version; a `CodeBlock` says the same thing with less chrome.",
    ],
    accessibility: [
      "Added and removed lines carry a real + or − character, so the change survives without colour.",
    ],
    motion: [
      "While `streaming` it opens, follows the newest line and fades new lines in.",
      "When it finishes it folds itself away (`collapseOnComplete`), because a finished diff in a transcript is a receipt.",
    ],
    responsive: ["The five-square size bar in the header is hidden below `sm`; the counts stay."],
  },
} satisfies FormeMetadata;
