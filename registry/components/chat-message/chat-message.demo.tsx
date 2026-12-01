"use client";

import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { ChatMessage } from "./chat-message";

const answer =
  "Use the calendar in range mode and pass isDisabled to block weekends. The grid keeps six weeks at every month, so the footer under it never jumps when someone pages through.";

export function ChatMessageDemo() {
  const [shown, setShown] = useState(0);

  // Reveal the reply a few characters at a time, the way a stream arrives.
  useEffect(() => {
    if (shown >= answer.length) return;
    const timer = setTimeout(() => setShown((count) => Math.min(answer.length, count + 3)), 18);
    return () => clearTimeout(timer);
  }, [shown]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <ChatMessage from="user">How do I let people pick a weekday-only date range?</ChatMessage>
      <ChatMessage
        from="assistant"
        name="Forme"
        avatar={<Sparkles />}
        streaming={shown < answer.length}
        copyText={answer}
        onRetry={() => setShown(0)}
        onFeedback={() => {}}
      >
        <p>{answer.slice(0, shown)}</p>
      </ChatMessage>
    </div>
  );
}
