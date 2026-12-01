import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "code-block",
  title: "Code Block",
  description:
    "Code an agent wrote or is writing: highlighted by a small built-in tokenizer in the theme's syntax colours, with line numbers, marked and diff lines, wrapping, a header with a title and actions, a small size for tool output, copy, and a view that follows streamed code until you scroll away.",
  category: "data-display",
  tier: "free",
  keywords: [
    "code",
    "syntax highlighting",
    "snippet",
    "pre",
    "streaming",
    "copy code",
    "diff",
    "terminal",
    "logs",
    "ai",
  ],
  entry: "./code-block.tsx",
  registryDependencies: ["forme-foundation"],
  examples: [
    {
      name: "wrapped",
      title: "Wrapped lines",
      description: "wrap: a long command with flags reads whole instead of scrolling sideways.",
    },
    {
      name: "explained",
      title: "Explained line by line",
      description:
        "Notes beside the code; choosing one marks the lines it explains with highlightLines.",
    },
    {
      name: "diff",
      title: "Diff lines",
      description:
        "diff reads the + and - markers into the gutter and tints added and removed lines.",
    },
    {
      name: "terminal",
      title: "Terminal output",
      description: "A title and icon instead of a file name, and a Run again action beside copy.",
    },
  ],
  usage: `import { CodeBlock } from "@/components/forme/code-block/code-block";

<CodeBlock filename="server.ts" language="ts" code={source} lineNumbers />`,
  guidance: {
    use: [
      "Code an assistant wrote or is writing, and code samples in docs.",
      "Streaming output with `streaming`, which keeps the newest line in view.",
    ],
    avoid: [
      "Changes to an existing file — show those as a `FileDiff`.",
      "Inline code inside a sentence; use a `<code>` element.",
    ],
    accessibility: [
      "Line numbers sit in their own column and are never selected or copied with the code.",
    ],
    motion: [
      "While `streaming`, the view follows the newest line until the reader scrolls up, and a caret blinks at the end.",
    ],
  },
} satisfies FormeMetadata;
