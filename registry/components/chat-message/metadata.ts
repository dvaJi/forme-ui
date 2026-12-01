import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "chat-message",
  title: "Chat Message",
  description:
    "One turn of an AI conversation: a compact bubble for the person, full-width prose for the assistant, a streaming caret, and copy, regenerate and feedback actions that keyboard and touch can always reach.",
  category: "data-display",
  tier: "free",
  keywords: ["chat message", "chat bubble", "ai chat", "assistant message", "llm", "conversation"],
  entry: "./chat-message.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { ChatMessage } from "@/components/forme/chat-message/chat-message";

<ChatMessage from="user">Summarise this thread.</ChatMessage>
<ChatMessage from="assistant" name="Forme" copyText={answer} onRetry={retry}>
  {answer}
</ChatMessage>`,
  guidance: {
    use: [
      "Each turn of a conversation with an assistant: a compact bubble for the person, full-width prose for the reply.",
    ],
    avoid: [
      "Chat between people, where both sides are equal; a symmetric message list reads better.",
    ],
    accessibility: [
      "Each turn is an `<article>` named by who said it.",
      "The copy, retry and feedback actions are always present at low contrast, so touch and keyboard reach them without hover.",
      "Copying and feedback are confirmed through a polite live region.",
    ],
    motion: ["While `streaming`, a caret blinks after the content."],
  },
} satisfies FormeMetadata;
