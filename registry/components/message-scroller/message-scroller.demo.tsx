"use client";

import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "../button/button";
import { ChatMessage } from "../chat-message/chat-message";
import { MessageScroller } from "./message-scroller";

interface Turn {
  from: "user" | "assistant";
  text: string;
}

const history: Turn[] = [
  { from: "user", text: "What does the free tier include?" },
  {
    from: "assistant",
    text: "Every component, block and template marked free, copied into your project as source. There is no runtime package, so nothing to keep in sync and nothing to pay for.",
  },
  { from: "user", text: "And if I change a component after adding it?" },
  {
    from: "assistant",
    text: "It is yours. The CLI never overwrites a file you have edited unless you pass --overwrite, and even then it shows the diff first.",
  },
  { from: "user", text: "Can I retheme everything at once?" },
  {
    from: "assistant",
    text: "Yes. Every colour is a semantic token in foundation.css, so changing --primary recolours the buttons, the selection, the links and the focus ring together.",
  },
];

const questions = [
  {
    ask: "How does dark mode work?",
    answer:
      "Each token is a single light-dark() declaration, switched by a .dark class on the root. There are no dark: variants to keep in step, so a component cannot be right in one theme and wrong in the other. The theme toggle sets the class and remembers the choice, and a small script in the head applies it before the first paint so nothing flashes.",
  },
  {
    ask: "Do the components work without JavaScript?",
    answer:
      "The static ones do: they are server components by default. Anything with state, like a menu or a dialog, is a client component, but the boundary sits as low as it can so the rest of the page stays on the server.",
  },
];

/** Scroll up while a reply streams: the transcript lets go, and the pill brings you back. */
export function MessageScrollerDemo() {
  const [turns, setTurns] = useState(history);
  const [asked, setAsked] = useState(0);
  const [streamed, setStreamed] = useState<number | null>(null);

  const answer = asked > 0 ? questions[(asked - 1) % questions.length]!.answer : "";
  const streaming = streamed !== null && streamed < answer.length;

  useEffect(() => {
    if (!streaming) return;
    const timer = setInterval(() => setStreamed((count) => (count ?? 0) + 4), 30);
    return () => clearInterval(timer);
  }, [streaming]);

  function ask() {
    const question = questions[asked % questions.length]!;
    setTurns((current) => [
      ...current,
      ...(streamed === null ? [] : [{ from: "assistant" as const, text: answer }]),
      { from: "user", text: question.ask },
    ]);
    setAsked((count) => count + 1);
    setStreamed(0);
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <MessageScroller
        rail
        busy={streaming}
        className="h-96 rounded-xl border border-border bg-card lit edge"
        contentClassName="flex flex-col gap-5 p-5"
      >
        {turns.map((turn, index) => (
          <ChatMessage key={index} from={turn.from} avatar={<Sparkles />}>
            {turn.text}
          </ChatMessage>
        ))}
        {streamed === null ? null : (
          <ChatMessage from="assistant" avatar={<Sparkles />} streaming={streaming}>
            {answer.slice(0, streamed)}
          </ChatMessage>
        )}
      </MessageScroller>
      <Button
        variant="secondary"
        size="small"
        className="self-start"
        onClick={ask}
        disabled={streaming}
      >
        Ask {questions[asked % questions.length]!.ask.toLowerCase().replace("?", "")}
      </Button>
    </div>
  );
}
