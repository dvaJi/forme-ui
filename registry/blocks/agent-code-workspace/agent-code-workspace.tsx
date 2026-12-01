"use client";

import { FileCode2, FileText, GitCompare, Search, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { CodeBlock } from "../../components/code-block/code-block";
import { FileDiff } from "../../components/file-diff/file-diff";
import type { FileDiffLine } from "../../components/file-diff/file-diff";
import {
  Message,
  MessageAvatar,
  MessageBubble,
  MessageContent,
} from "../../components/message/message";
import { MessageScroller } from "../../components/message-scroller/message-scroller";
import {
  Tabs,
  TabsContent,
  TabsIndicator,
  TabsList,
  TabsTrigger,
} from "../../components/tabs/tabs";
import { ToolOutput, ToolResult } from "../../components/tool-result/tool-result";
import { cn } from "../../lib/cn";
import { AgentComposer } from "../agent-composer/agent-composer";
import { AgentLog, AgentLogItem, AgentLogWorking } from "../agent-log/agent-log";

/*
 * The stand-in agent. One run is a timeline of ticks; each part of the page
 * reads how far the run has got. Replace it with your agent's events: the
 * page only needs the log, the diffs, the file and the test output as they
 * arrive.
 */
const DIFF: FileDiffLine[] = [
  { oldLine: 12, newLine: 12, content: "export function invoiceTotal(plan: Plan, days: number) {" },
  { type: "removed", oldLine: 13, content: "  return plan.price;" },
  { type: "added", newLine: 13, content: "  // Bill only the part of the cycle that is left." },
  { type: "added", newLine: 14, content: "  const share = days / plan.cycleDays;" },
  { type: "added", newLine: 15, content: "  return Math.round(plan.price * share * 100) / 100;" },
  { oldLine: 14, newLine: 16, content: "}" },
];
const TEST = `import { expect, test } from "vitest";
import { invoiceTotal } from "./invoices";

const plan = { price: 30, cycleDays: 30 };

test("bills the days that are left", () => {
  expect(invoiceTotal(plan, 10)).toBe(10);
});

test("a full cycle is the full price", () => {
  expect(invoiceTotal(plan, 30)).toBe(30);
});`;
const LOG = [
  "$ pnpm vitest run billing",
  " ✓ billing/invoices.test.ts (2)",
  "",
  " Test Files  1 passed (1)",
  "      Tests  2 passed (2)",
];

// When each part starts, in ticks of 400ms.
const T = { search: 1, read: 3, diff: 4, test: 10, run: 16, answer: 21 };
const TEST_CHUNK = Math.ceil(TEST.length / (T.run - T.test));
const END = T.answer + 1;

interface Run {
  id: number;
  prompt: string;
  tick: number;
}

/**
 * A coding agent at work: the conversation on the left, what it changed on
 * the right.
 *
 * The left column is the transcript — your request, the agent's steps drawing
 * themselves as a log, the test run as a tool result, the answer. The right
 * panel is the work: every changed file as a diff that streams and then folds,
 * and the new file being written in a code block. On a phone the two are one
 * view at a time, switched from the header.
 */
export function AgentCodeWorkspace({ className }: { className?: string }) {
  const [runs, setRuns] = useState<Run[]>([
    { id: 0, prompt: "Prorate invoices when a plan changes mid-cycle, and test it.", tick: 0 },
  ]);
  const [view, setView] = useState<"chat" | "changes">("chat");
  const run = runs[runs.length - 1]!;
  const working = run.tick < END;
  const at = (tick: number) => run.tick >= tick;

  useEffect(() => {
    if (!working) return;
    const timer = setInterval(() => {
      setRuns((current) =>
        current.map((entry, index) =>
          index === current.length - 1 ? { ...entry, tick: entry.tick + 1 } : entry,
        ),
      );
    }, 400);
    return () => clearInterval(timer);
  }, [working]);

  const diffLines = DIFF.slice(0, Math.max(0, Math.min(DIFF.length, run.tick - T.diff + 1)));
  const diffStreaming = at(T.diff) && diffLines.length < DIFF.length;
  const testCode = TEST.slice(0, Math.max(0, (run.tick - T.test + 1) * TEST_CHUNK));
  const testStreaming = at(T.test) && testCode.length < TEST.length;
  const logLines = LOG.slice(0, Math.max(0, run.tick - T.run + 1));
  const added = DIFF.filter((line) => line.type === "added").length + TEST.split("\n").length;
  const removed = DIFF.filter((line) => line.type === "removed").length;

  return (
    <div
      data-slot="agent-code-workspace"
      className={cn("flex h-full min-h-0 flex-col bg-background text-foreground", className)}
    >
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
        <h2 className="min-w-0 truncate text-body-medium text-foreground">Prorated invoices</h2>
        <span className="hidden font-mono text-caption-1-regular text-muted-foreground sm:inline">
          acme/billing · fix/proration
        </span>
        {/* One view at a time below lg; both side by side above it. */}
        <div
          role="group"
          aria-label="View"
          className="well ms-auto flex rounded-md bg-muted p-0.5 lg:hidden"
        >
          {(["chat", "changes"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => setView(option)}
              className="h-7 cursor-pointer rounded-sm px-2.5 text-caption-1-medium text-muted-foreground capitalize aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-xs"
            >
              {option}
            </button>
          ))}
        </div>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]">
        <section
          aria-label="Conversation"
          className={cn("min-h-0 flex-col", view === "chat" ? "flex" : "hidden lg:flex")}
        >
          <MessageScroller
            busy={working}
            className="flex-1"
            contentClassName="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6"
          >
            {runs.map((entry) => {
              const done = entry.tick >= END;
              const past = (tick: number) => entry.tick >= tick;
              return (
                <div key={entry.id} className="flex flex-col gap-6">
                  <Message from="user" animate={entry.id > 0}>
                    <MessageContent>
                      <MessageBubble>{entry.prompt}</MessageBubble>
                    </MessageContent>
                  </Message>
                  <Message from="assistant">
                    <MessageAvatar>
                      <Sparkles />
                    </MessageAvatar>
                    <MessageContent className="gap-3">
                      <AgentLog label="Steps" className="w-full">
                        {past(T.search) ? (
                          <AgentLogItem
                            icon={<Search />}
                            title="Searched the codebase for invoiceTotal"
                            status={past(T.read) ? "done" : "running"}
                            meta={past(T.read) ? "2 files" : undefined}
                          />
                        ) : null}
                        {past(T.read) ? (
                          <AgentLogItem
                            icon={<FileText />}
                            title="Read billing/invoices.ts"
                            meta="0.4s"
                          />
                        ) : null}
                        {past(T.diff) ? (
                          <AgentLogItem
                            icon={<GitCompare />}
                            title="Edited billing/invoices.ts"
                            status={past(T.test) ? "done" : "running"}
                            meta="+3 −1"
                          />
                        ) : null}
                        {past(T.test) ? (
                          <AgentLogItem
                            icon={<FileCode2 />}
                            title="Wrote billing/invoices.test.ts"
                            status={past(T.run) ? "done" : "running"}
                            meta={past(T.run) ? "+12" : undefined}
                          />
                        ) : null}
                      </AgentLog>
                      {past(T.run) ? (
                        <ToolResult
                          className="w-full animate-enter"
                          tool="bash"
                          kind="terminal"
                          title={
                            past(T.answer) ? "Ran the billing tests" : "Running the billing tests"
                          }
                          meta={past(T.answer) ? "0.9s" : undefined}
                          status={past(T.answer) ? "success" : "running"}
                        >
                          <ToolOutput>
                            {(entry.id === run.id ? logLines : LOG).join("\n")}
                          </ToolOutput>
                        </ToolResult>
                      ) : null}
                      {done ? (
                        <MessageBubble className="animate-enter">
                          Invoices now bill only the part of the cycle that is left, rounded to the
                          cent. The new tests cover a partial and a full cycle, and both pass.
                        </MessageBubble>
                      ) : (
                        <AgentLogWorking>{past(T.run) ? "Testing" : "Working"}</AgentLogWorking>
                      )}
                    </MessageContent>
                  </Message>
                </div>
              );
            })}
          </MessageScroller>

          <div className="mx-auto w-full max-w-2xl shrink-0 px-4 pb-4">
            <AgentComposer
              placeholder="Ask for a change"
              busy={working}
              onStop={() =>
                setRuns((current) =>
                  current.map((entry, index) =>
                    index === current.length - 1 ? { ...entry, tick: END } : entry,
                  ),
                )
              }
              onSubmit={({ text }) =>
                setRuns((current) => [...current, { id: current.length, prompt: text, tick: 0 }])
              }
            />
          </div>
        </section>

        <aside
          aria-label="Changes"
          className={cn(
            "min-h-0 flex-col border-border bg-card lg:border-s",
            view === "changes" ? "flex" : "hidden lg:flex",
          )}
        >
          <Tabs defaultValue="changes" className="flex min-h-0 flex-1 flex-col">
            <div className="flex h-12 shrink-0 items-center gap-3 border-b border-border px-4">
              <TabsList aria-label="Panel">
                <TabsIndicator />
                <TabsTrigger value="changes">Changes</TabsTrigger>
                <TabsTrigger value="file">New file</TabsTrigger>
              </TabsList>
              {at(T.diff) ? (
                <span className="ms-auto animate-fade-in font-mono text-caption-1-medium tnum">
                  <span className="text-success-strong">+{added}</span>{" "}
                  <span className="text-destructive-strong">−{removed}</span>
                </span>
              ) : null}
            </div>
            <TabsContent value="changes" className="min-h-0 flex-1 overflow-y-auto p-4">
              {at(T.diff) ? (
                <div className="flex flex-col gap-3">
                  <FileDiff
                    file="billing/invoices.ts"
                    language="ts"
                    lines={diffLines}
                    streaming={diffStreaming}
                    collapseOnComplete={false}
                    copyText={DIFF.map((line) => line.content).join("\n")}
                  />
                  {at(T.test) ? (
                    <FileDiff
                      className="animate-enter"
                      file="billing/invoices.test.ts"
                      language="ts"
                      streaming={testStreaming}
                      defaultOpen={false}
                      lines={testCode.split("\n").map((content, index) => ({
                        type: "added" as const,
                        newLine: index + 1,
                        content,
                      }))}
                    />
                  ) : null}
                </div>
              ) : (
                <p className="py-10 text-center text-body-2-regular text-muted-foreground">
                  Changes appear here as the agent makes them.
                </p>
              )}
            </TabsContent>
            <TabsContent value="file" className="min-h-0 flex-1 overflow-y-auto p-4">
              {at(T.test) ? (
                <CodeBlock
                  code={testCode}
                  language="ts"
                  filename="billing/invoices.test.ts"
                  streaming={testStreaming}
                  maxHeight={520}
                />
              ) : (
                <p className="py-10 text-center text-body-2-regular text-muted-foreground">
                  No new files yet.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </aside>
      </div>
    </div>
  );
}
