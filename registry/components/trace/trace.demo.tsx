import { Bot, Brain, FileText, Globe, ListChecks, Search, SquareTerminal } from "lucide-react";

import { CodeBlock } from "../code-block/code-block";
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
} from "./trace";

const OUTPUT = `$ pnpm test billing
 ✓ prorates a mid-cycle upgrade (12 ms)
 ✓ credits unused seats on downgrade (4 ms)
 ✓ keeps the anchor date (2 ms)

Tests  3 passed (3)`;

export function TraceDemo() {
  return (
    <div className="w-full max-w-xl">
      <Trace label="Agent steps">
        <TraceItem>
          <TraceTrigger>
            <TraceIcon>
              <Brain />
            </TraceIcon>
            <TraceTitle>Thought for 4s</TraceTitle>
          </TraceTrigger>
          <TraceContent>
            <p>
              Prorations live in billing/plans.ts. The upgrade path charges the full price on the
              same day, so I need the remaining days in the cycle and the price difference.
            </p>
          </TraceContent>
        </TraceItem>

        <TraceItem defaultOpen>
          <TraceTrigger>
            <TraceIcon>
              <Search />
            </TraceIcon>
            <TraceTitle>Searched the web</TraceTitle>
            <TraceDescription>stripe mid-cycle proration</TraceDescription>
            <TraceStatus>3 results</TraceStatus>
          </TraceTrigger>
          <TraceContent>
            <Trace label="Results">
              {[
                ["Prorations", "docs.stripe.com"],
                ["Upgrade and downgrade subscriptions", "docs.stripe.com"],
                ["Proration behaviour in Paddle", "developer.paddle.com"],
              ].map(([title, host]) => (
                <TraceItem key={title}>
                  <TraceRow asChild>
                    <a href="#trace" className="no-underline">
                      <TraceIcon>
                        <Globe />
                      </TraceIcon>
                      <TraceTitle className="text-body-2-regular">{title}</TraceTitle>
                      <TraceDescription>{host}</TraceDescription>
                    </a>
                  </TraceRow>
                </TraceItem>
              ))}
            </Trace>
          </TraceContent>
        </TraceItem>

        <TraceItem>
          <TraceTrigger>
            <TraceIcon>
              <SquareTerminal />
            </TraceIcon>
            <TraceTitle>Ran the billing tests</TraceTitle>
            <TraceDescription className="font-mono">pnpm test billing</TraceDescription>
            <TraceStatus>1.2s</TraceStatus>
          </TraceTrigger>
          <TraceContent>
            <CodeBlock code={OUTPUT} size="small" header={false} lineNumbers={false} />
          </TraceContent>
        </TraceItem>

        <TraceItem status="error">
          <TraceRow>
            <TraceIcon>
              <FileText />
            </TraceIcon>
            <TraceTitle>Read billing/legacy.ts</TraceTitle>
            <TraceDescription>File not found</TraceDescription>
            <TraceStatus />
          </TraceRow>
        </TraceItem>

        <TraceItem status="running" defaultOpen>
          <TraceTrigger>
            <TraceIcon>
              <Bot />
            </TraceIcon>
            <TraceTitle>Reviewer subagent</TraceTitle>
            <TraceDescription>Checking the change</TraceDescription>
            <TraceStatus />
          </TraceTrigger>
          <TraceContent>
            <Trace label="Reviewer steps">
              <TraceItem>
                <TraceRow>
                  <TraceIcon>
                    <FileText />
                  </TraceIcon>
                  <TraceTitle className="text-body-2-regular">Read billing/plans.ts</TraceTitle>
                  <TraceStatus>0.3s</TraceStatus>
                </TraceRow>
              </TraceItem>
              <TraceItem status="running">
                <TraceRow>
                  <TraceIcon>
                    <ListChecks />
                  </TraceIcon>
                  <TraceTitle className="text-body-2-regular">
                    Comparing against the spec
                  </TraceTitle>
                  <TraceStatus />
                </TraceRow>
              </TraceItem>
            </Trace>
          </TraceContent>
        </TraceItem>

        <TraceItem status="pending">
          <TraceRow>
            <TraceIcon>
              <SquareTerminal />
            </TraceIcon>
            <TraceTitle>Open a pull request</TraceTitle>
            <TraceStatus />
          </TraceRow>
        </TraceItem>
      </Trace>
    </div>
  );
}
