import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "message-scroller",
  title: "Message Scroller",
  description:
    "The scrolling transcript of a chat: it follows a streaming reply, lets go the moment you scroll up, and brings you back with a Jump to latest pill. An optional rail of ticks previews and jumps to any message.",
  category: "data-display",
  tier: "free",
  keywords: [
    "chat",
    "transcript",
    "auto scroll",
    "stick to bottom",
    "streaming",
    "ai chat",
    "scroll",
  ],
  entry: "./message-scroller.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { MessageScroller } from "@/components/forme/message-scroller/message-scroller";

<MessageScroller busy={streaming} rail className="h-[32rem]">
  {messages.map((message) => (
    <ChatMessage key={message.id} from={message.from}>{message.text}</ChatMessage>
  ))}
</MessageScroller>`,
  guidance: {
    use: ["The transcript of a chat or a log that grows while it is read."],
    avoid: [
      "Static lists that never grow while they are on screen — an ordinary scroll area is enough.",
    ],
    accessibility: [
      "The transcript is a labelled `log`, and `busy` tells screen readers to wait while a reply streams.",
      "A “Jump to latest” pill appears when the reader has scrolled away, and says “New messages” when something arrives.",
    ],
    motion: [
      "It follows a stream instantly rather than smoothly, because a smooth scroll chasing growth lags a line behind.",
      "Any scroll up lets go of the live end; reaching the end again, or sending a message, rejoins it.",
      "Jumping back is smooth, and instant with reduced motion.",
    ],
  },
} satisfies FormeMetadata;
