import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "prompt-input",
  title: "Prompt Input",
  description:
    "The composer for an AI chat. Enter sends and Shift+Enter breaks a line without ever sending half an IME word. It grows with the text, takes pasted images as attachments, has a slot for model pickers and toggles, and its send button turns into stop while a reply streams.",
  category: "inputs",
  tier: "free",
  keywords: ["prompt input", "chat input", "composer", "ai", "llm", "message box", "chatgpt input"],
  entry: "./prompt-input.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
