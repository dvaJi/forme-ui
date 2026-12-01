import { Brain, Globe, Wrench } from "lucide-react";

import { CodeBlock } from "../../code-block/code-block";
import {
  Trace,
  TraceContent,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceRow,
  TraceStatus,
  TraceTitle,
  TraceTrigger,
} from "../trace";
import type { TraceStatusValue } from "../trace";

/**
 * The parts of an AI SDK `UIMessage` that are steps rather than prose. Written
 * out here so the example runs without the `ai` package; with it, use
 * `UIMessage["parts"][number]`.
 */
type Part =
  | { type: "text"; text: string }
  | { type: "reasoning"; text: string; state?: "streaming" | "done" }
  | {
      type: `tool-${string}`;
      toolCallId: string;
      state: "input-streaming" | "input-available" | "output-available" | "output-error";
      input?: unknown;
      output?: unknown;
      errorText?: string;
    }
  | { type: "source-url"; sourceId: string; url: string; title?: string };

const PARTS: Part[] = [
  { type: "reasoning", text: "The user wants this week's failed deploys.", state: "done" },
  {
    type: "tool-listDeploys",
    toolCallId: "call_1",
    state: "output-available",
    input: { status: "failed", since: "7d" },
    output: [{ id: "dpl_82", app: "web", reason: "Build timed out" }],
  },
  { type: "source-url", sourceId: "s1", url: "https://vercel.com/docs/deployments" },
  { type: "tool-getLogs", toolCallId: "call_2", state: "input-available", input: { id: "dpl_82" } },
];

function toolStatus(state: string): TraceStatusValue {
  if (state === "output-available") return "done";
  if (state === "output-error") return "error";
  return "running";
}

function TracePart({ part }: { part: Part }) {
  if (part.type === "reasoning") {
    return (
      <TraceItem status={part.state === "streaming" ? "running" : "done"}>
        <TraceTrigger>
          <TraceIcon>
            <Brain />
          </TraceIcon>
          <TraceTitle>{part.state === "streaming" ? "Thinking" : "Reasoning"}</TraceTitle>
        </TraceTrigger>
        <TraceContent>{part.text}</TraceContent>
      </TraceItem>
    );
  }
  if (part.type === "source-url") {
    return (
      <TraceItem>
        <TraceRow asChild>
          <a href={part.url} target="_blank" rel="noreferrer" className="no-underline">
            <TraceIcon>
              <Globe />
            </TraceIcon>
            <TraceTitle>{part.title ?? new URL(part.url).hostname}</TraceTitle>
            <TraceDescription>{part.url}</TraceDescription>
          </a>
        </TraceRow>
      </TraceItem>
    );
  }
  if (part.type.startsWith("tool-") && "toolCallId" in part) {
    const name = part.type.slice(5);
    return (
      <TraceItem status={toolStatus(part.state)}>
        <TraceTrigger>
          <TraceIcon>
            <Wrench />
          </TraceIcon>
          <TraceTitle className="font-mono">{name}</TraceTitle>
          <TraceDescription>{JSON.stringify(part.input)}</TraceDescription>
          <TraceStatus />
        </TraceTrigger>
        <TraceContent>
          <CodeBlock
            code={JSON.stringify(part.output ?? part.errorText ?? null, null, 2)}
            language="json"
            size="small"
            title="Output"
            lineNumbers={false}
          />
        </TraceContent>
      </TraceItem>
    );
  }
  return null;
}

export function AiSdkExample() {
  return (
    <Trace label="Agent steps" className="w-full max-w-xl">
      {PARTS.map((part, index) => (
        <TracePart key={index} part={part} />
      ))}
    </Trace>
  );
}
