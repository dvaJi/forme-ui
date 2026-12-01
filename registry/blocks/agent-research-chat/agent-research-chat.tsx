"use client";

import { BookOpen, Database, Globe, Search, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { Citation, Citations } from "../../components/citations/citations";
import type { CitationSource } from "../../components/citations/citations";
import {
  Message,
  MessageAvatar,
  MessageBubble,
  MessageContent,
} from "../../components/message/message";
import { MessageScroller } from "../../components/message-scroller/message-scroller";
import { TaskList } from "../../components/task-list/task-list";
import type { Task, TaskStatus } from "../../components/task-list/task-list";
import { ToolApproval } from "../../components/tool-approval/tool-approval";
import type { ToolApprovalStatus } from "../../components/tool-approval/tool-approval";
import { ToolOutput, ToolResult } from "../../components/tool-result/tool-result";
import { TooltipProvider } from "../../components/tooltip/tooltip";
import { cn } from "../../lib/cn";
import { AgentComposer } from "../agent-composer/agent-composer";
import { AgentLog, AgentLogItem, AgentLogWorking } from "../agent-log/agent-log";

/*
 * The stand-in agent: a timeline of 450ms ticks that stops at the approval
 * until it is answered. Replace it with your agent's events.
 */
const SOURCES: CitationSource[] = [
  {
    title: "Prorations for subscription changes",
    url: "https://docs.stripe.com/billing/subscriptions/prorations",
  },
  { title: "Proration explained", url: "https://www.paddle.com/help/manage/proration" },
  {
    title: "How SaaS companies handle mid-cycle upgrades",
    url: "https://www.chargebee.com/blog/proration/",
  },
];
const QUERY = `SELECT plan, count(*) AS changes
FROM subscription_events
WHERE kind = 'upgrade' AND day_of_cycle > 1
GROUP BY plan;`;
const RESULT = ` plan    | changes
---------+---------
 starter |     412
 team    |     188
(2 rows)`;

const T = { search: 1, read: 5, ask: 6, query: 7, answer: 10, end: 12 };

type Approval = "pending" | "approved" | "denied";

interface Run {
  id: number;
  prompt: string;
  tick: number;
  approval: Approval;
}

/**
 * A research agent that shows its working and asks before it acts.
 *
 * Under your question it keeps a plan that ticks itself off, a log of where it
 * searched with each source branching in as it is found, and — before it
 * touches production — an approval card that stops the run until you answer.
 * Allow it and the query runs as a tool result; deny it and the plan marks
 * that step cancelled and the answer says what it could not check. The answer
 * cites its sources inline, each marker previewing its page, with the full
 * list folded underneath.
 */
export function AgentResearchChat({ className }: { className?: string }) {
  const [runs, setRuns] = useState<Run[]>([
    {
      id: 0,
      prompt: "Should we prorate upgrades mid-cycle? How often would it matter for us?",
      tick: 0,
      approval: "pending",
    },
  ]);
  const run = runs[runs.length - 1]!;
  const waiting = run.tick >= T.ask && run.approval === "pending";
  const working = run.tick < T.end && !waiting;

  const update = (change: Partial<Run>) =>
    setRuns((current) =>
      current.map((entry, index) =>
        index === current.length - 1 ? { ...entry, ...change } : entry,
      ),
    );

  useEffect(() => {
    if (!working) return;
    const timer = setInterval(() => {
      setRuns((current) =>
        current.map((entry, index) =>
          index === current.length - 1 ? { ...entry, tick: entry.tick + 1 } : entry,
        ),
      );
    }, 450);
    return () => clearInterval(timer);
  }, [working]);

  return (
    <TooltipProvider>
      <div
        data-slot="agent-research-chat"
        className={cn("flex h-full min-h-0 flex-col bg-background text-foreground", className)}
      >
        <header className="flex h-14 shrink-0 items-center gap-2.5 border-b border-border px-4">
          <BookOpen aria-hidden className="size-4 text-muted-foreground" />
          <h2 className="text-body-medium text-foreground">Research</h2>
        </header>

        <MessageScroller
          busy={working}
          className="flex-1"
          contentClassName="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6"
        >
          {runs.map((entry) => (
            <Turn
              key={entry.id}
              run={entry}
              onApprove={() => update({ approval: "approved" })}
              onDeny={() => update({ approval: "denied" })}
            />
          ))}
        </MessageScroller>

        <div className="mx-auto w-full max-w-2xl shrink-0 px-4 pb-4">
          <AgentComposer
            placeholder="Ask a question"
            busy={working}
            onStop={() => update({ tick: T.end })}
            onSubmit={({ text }) =>
              setRuns((current) => [
                ...current,
                { id: current.length, prompt: text, tick: 0, approval: "pending" },
              ])
            }
          />
        </div>
      </div>
    </TooltipProvider>
  );
}

function Turn({ run, onApprove, onDeny }: { run: Run; onApprove: () => void; onDeny: () => void }) {
  const at = (tick: number) => run.tick >= tick;
  const denied = run.approval === "denied";
  const queried = run.approval === "approved";
  const waiting = at(T.ask) && run.approval === "pending";
  const found = SOURCES.slice(0, Math.max(0, Math.min(SOURCES.length, run.tick - T.search)));

  const step = (start: number, end: number): TaskStatus =>
    at(end) ? "done" : at(start) ? "running" : "pending";
  const tasks: Task[] = [
    { id: "search", title: "Search for how others prorate", status: step(T.search, T.read) },
    { id: "read", title: "Read the best sources", status: step(T.read, T.ask) },
    {
      id: "query",
      title: "Count mid-cycle upgrades in production",
      status: denied
        ? "cancelled"
        : queried && at(T.answer)
          ? "done"
          : at(T.ask)
            ? "running"
            : "pending",
      detail: at(T.ask) && run.approval === "pending" ? "Waiting for your approval" : undefined,
    },
    { id: "answer", title: "Write the answer", status: step(T.answer, T.end) },
  ];

  const approval: ToolApprovalStatus =
    run.approval === "pending"
      ? "pending"
      : denied
        ? "denied"
        : at(T.answer)
          ? "complete"
          : "running";

  return (
    <div className="flex flex-col gap-6">
      <Message from="user" animate={run.id > 0}>
        <MessageContent>
          <MessageBubble>{run.prompt}</MessageBubble>
        </MessageContent>
      </Message>
      <Message from="assistant">
        <MessageAvatar>
          <Sparkles />
        </MessageAvatar>
        <MessageContent className="gap-3">
          <TaskList title="Plan" tasks={tasks} className="w-full" />

          {at(T.search) ? (
            <AgentLog label="Research" className="w-full">
              <AgentLogItem
                icon={<Search />}
                title="Searched the web for prorating upgrades"
                status={at(T.read) ? "done" : "running"}
                meta={at(T.read) ? `${SOURCES.length} sources` : undefined}
              >
                {found.length ? (
                  <AgentLog>
                    {found.map((source, index) => (
                      <AgentLogItem key={index} icon={<Globe />} title={source.title} />
                    ))}
                  </AgentLog>
                ) : null}
              </AgentLogItem>
              {at(T.read) ? (
                <AgentLogItem
                  icon={<BookOpen />}
                  title={`Read ${SOURCES.length} pages`}
                  status={at(T.ask) ? "done" : "running"}
                  meta={at(T.ask) ? "2.1s" : undefined}
                />
              ) : null}
            </AgentLog>
          ) : null}

          {at(T.ask) ? (
            <ToolApproval
              className="w-full animate-enter"
              tool="postgres.query"
              title="Run a read-only query on production?"
              description="Counts last quarter's upgrades that happened after the first day of a cycle. It reads one table and changes nothing."
              parameters={[
                { label: "database", value: "billing (replica)" },
                { label: "query", value: <ToolOutput language="text">{QUERY}</ToolOutput> },
                { label: "timeout", value: "10s" },
              ]}
              status={approval}
              onApprove={onApprove}
              onDeny={onDeny}
            />
          ) : null}

          {queried && at(T.query) ? (
            <ToolResult
              className="w-full animate-enter"
              tool="postgres.query"
              icon={<Database />}
              title="Counted mid-cycle upgrades"
              meta={at(T.answer) ? "84ms" : undefined}
              status={at(T.answer) ? "success" : "running"}
            >
              <ToolOutput>{at(T.answer) ? RESULT : "Running…"}</ToolOutput>
            </ToolResult>
          ) : null}

          {at(T.end) ? (
            <div className="flex w-full animate-enter flex-col gap-3">
              <MessageBubble>
                <p>
                  Yes. Prorating charges only for the part of the cycle that is left
                  <Citation index={1} source={SOURCES[0]!} />, which is what customers expect from
                  an upgrade, and most billing providers already do it by default
                  <Citation index={2} source={SOURCES[1]!} />.
                </p>
                <p>
                  {denied
                    ? "I did not count how often it happens for you, because the query was not approved. Without it, the usual pattern is that most upgrades land mid-cycle"
                    : "It matters for you: 600 upgrades last quarter landed after the first day of a cycle, 412 of them on Starter. Each of those was billed the full price"}
                  <Citation index={3} source={SOURCES[2]!} />.
                </p>
              </MessageBubble>
              <Citations sources={SOURCES} />
            </div>
          ) : waiting ? null : (
            <AgentLogWorking>{at(T.answer) ? "Writing" : "Researching"}</AgentLogWorking>
          )}
        </MessageContent>
      </Message>
    </div>
  );
}
