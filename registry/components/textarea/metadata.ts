import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "textarea",
  title: "Textarea",
  description:
    "A labelled multi-line field that grows with its content using CSS alone, with help text, an error state and an optional character count that warns as you near the limit.",
  category: "inputs",
  tier: "free",
  keywords: [
    "textarea",
    "multiline",
    "autosize",
    "auto grow",
    "character count",
    "shadcn textarea",
  ],
  entry: "./textarea.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
