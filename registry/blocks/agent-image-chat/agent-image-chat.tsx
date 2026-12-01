"use client";

import { Download, ImageIcon, Repeat2, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "../../components/button/button";
import { ImageGeneration } from "../../components/image-generation/image-generation";
import type { ImageGenerationStatus } from "../../components/image-generation/image-generation";
import {
  Message,
  MessageAvatar,
  MessageBubble,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "../../components/message/message";
import { MessageScroller } from "../../components/message-scroller/message-scroller";
import { cn } from "../../lib/cn";
import { AgentComposer } from "../agent-composer/agent-composer";

interface Generation {
  id: number;
  prompt: string;
  /** How far the stand-in generator has got; see `statusAt`. */
  tick: number;
  stopped?: boolean;
}

// The stand-in generator's timeline, in ticks of 350ms. Replace `statusAt`
// and the interval below with your provider's events.
const DONE = 14;
function statusAt(generation: Generation): ImageGenerationStatus {
  if (generation.stopped) return "error";
  if (generation.tick < 2) return "queued";
  if (generation.tick < 10) return "generating";
  if (generation.tick < DONE) return "refining";
  return "complete";
}

/** A stand-in for the generated image, drawn from the chart tokens so it follows the theme. */
function Artwork({ seed }: { seed: number }) {
  const hue = (offset: number) => `var(--chart-${((seed + offset) % 8) + 1})`;
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="400" height="400" fill={hue(5)} />
      <circle cx={120 + (seed % 3) * 90} cy="120" r="54" fill={hue(2)} />
      <path d="M0 270 Q110 170 210 250 T400 220 V400 H0Z" fill={hue(0)} />
      <path d="M0 320 Q140 250 260 310 T400 300 V400 H0Z" fill={hue(3)} />
      <path d="M0 360 Q120 330 230 360 T400 350 V400 H0Z" fill={hue(1)} />
    </svg>
  );
}

/**
 * A chat that makes images.
 *
 * Each prompt is a turn: your words on the right, and on the left an image
 * that holds its shape from the moment it is asked for, ripples while it
 * generates and sharpens in as it refines. A finished image offers a download
 * and "Variations", which asks again with the same prompt. While one is
 * working the composer's edge runs and send becomes Stop.
 *
 * The generator here is a timer. Swap `statusAt` and the interval for your
 * provider's progress events; everything else is layout.
 */
export function AgentImageChat({ className }: { className?: string }) {
  const [generations, setGenerations] = useState<Generation[]>([
    { id: 0, prompt: "A quiet valley at dusk, layered hills, a low sun", tick: DONE },
  ]);
  const latest = generations[generations.length - 1];
  const working = latest !== undefined && !latest.stopped && latest.tick < DONE;

  useEffect(() => {
    if (!working) return;
    const timer = setInterval(() => {
      setGenerations((current) =>
        current.map((generation, index) =>
          index === current.length - 1 ? { ...generation, tick: generation.tick + 1 } : generation,
        ),
      );
    }, 350);
    return () => clearInterval(timer);
  }, [working]);

  function generate(prompt: string) {
    setGenerations((current) => [...current, { id: current.length, prompt, tick: 0 }]);
  }

  function stop() {
    setGenerations((current) =>
      current.map((generation, index) =>
        index === current.length - 1 ? { ...generation, stopped: true } : generation,
      ),
    );
  }

  return (
    <div
      data-slot="agent-image-chat"
      className={cn("flex h-full min-h-0 flex-col bg-background text-foreground", className)}
    >
      <header className="flex h-14 shrink-0 items-center gap-2.5 border-b border-border px-4">
        <ImageIcon aria-hidden className="size-4 text-muted-foreground" />
        <h2 className="text-body-medium text-foreground">Studio</h2>
        <span className="ms-auto rounded-full bg-muted px-2 py-0.5 text-caption-1-medium text-muted-foreground">
          Forme Image 2
        </span>
      </header>

      <MessageScroller
        rail
        busy={working}
        className="flex-1"
        contentClassName="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6"
      >
        {generations.map((generation) => {
          const status = statusAt(generation);
          const fresh = generation.id > 0;
          return (
            <div key={generation.id} className="flex flex-col gap-6">
              <Message from="user" animate={fresh}>
                <MessageContent>
                  <MessageBubble>{generation.prompt}</MessageBubble>
                </MessageContent>
              </Message>
              <Message from="assistant" animate={fresh}>
                <MessageAvatar>
                  <Sparkles />
                </MessageAvatar>
                <MessageContent>
                  <MessageHeader>
                    <span className="text-foreground">Forme</span> · 1024 × 1024
                  </MessageHeader>
                  <MessageBubble variant="plain">
                    <ImageGeneration
                      status={status}
                      prompt={generation.prompt}
                      statusText={generation.stopped ? "Stopped" : undefined}
                      progress={
                        status === "generating" ? ((generation.tick - 1) / 9) * 100 : undefined
                      }
                      onRetry={() => generate(generation.prompt)}
                    >
                      <Artwork seed={generation.id} />
                    </ImageGeneration>
                  </MessageBubble>
                  {status === "complete" ? (
                    <MessageFooter className="animate-fade-in">
                      <Button
                        variant="ghost"
                        size="xs"
                        iconOnly
                        leadingIcon={Download}
                        aria-label="Download"
                      />
                      <Button
                        variant="ghost"
                        size="xs"
                        leadingIcon={Repeat2}
                        onClick={() => generate(generation.prompt)}
                        disabled={working}
                      >
                        Variations
                      </Button>
                    </MessageFooter>
                  ) : null}
                </MessageContent>
              </Message>
            </div>
          );
        })}
      </MessageScroller>

      <div className="mx-auto w-full max-w-2xl shrink-0 px-4 pb-4">
        <AgentComposer
          placeholder="Describe an image"
          busy={working}
          onStop={stop}
          onSubmit={({ text }) => generate(text)}
          attachments={false}
        />
      </div>
    </div>
  );
}
