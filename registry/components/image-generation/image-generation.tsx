"use client";

import { CircleAlert, RotateCcw } from "lucide-react";
import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

import { cn } from "../../lib/cn";

export type ImageGenerationStatus = "queued" | "generating" | "refining" | "complete" | "error";

export interface ImageGenerationProps {
  /** The image once there is one: an img, Next's Image, a video. Shown blurred while refining. */
  children?: ReactNode;
  status?: ImageGenerationStatus;
  /** What was asked for. Shown under the frame and used in the accessible name. */
  prompt?: string;
  /** A chip in the corner: "1024 × 1024". */
  resolution?: string;
  /** Reserved before the image exists, so nothing below moves when it arrives. */
  aspectRatio?: CSSProperties["aspectRatio"];
  /** 0–100, drawn as a thin bar along the bottom while working. */
  progress?: number;
  /** Replaces the status line's words. */
  statusText?: string;
  onRetry?: () => void;
  className?: string;
}

const STATUS_TEXT: Record<ImageGenerationStatus, string> = {
  queued: "Waiting to start",
  generating: "Generating image",
  refining: "Refining details",
  complete: "Image ready",
  error: "Generation failed",
};

const GAP = 10;

/**
 * The field of dots behind an image that does not exist yet. A soft cluster
 * swells and pushes the dots apart; it drifts on its own, and follows a fine
 * pointer when one is over it. Drawn on a canvas in `currentColor`, so it takes
 * the theme's ink, and only while it is working — the loop stops the frame the
 * image is ready. Reduced motion draws one still frame.
 */
function DotField({ active }: { active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    const context = node?.getContext("2d");
    if (!node || !context || !active) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hover = matchMedia("(hover: hover) and (pointer: fine)").matches;
    let frame = 0;
    let width = 0;
    let height = 0;
    let ink = "currentColor";
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, inside: false };

    const resize = () => {
      const box = node.getBoundingClientRect();
      width = box.width;
      height = box.height;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      node.width = Math.round(width * ratio);
      node.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      ink = getComputedStyle(node).color;
      pointer.x = pointer.tx = width / 2;
      pointer.y = pointer.ty = height / 2;
    };

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      if (!pointer.inside) {
        pointer.tx = width / 2 + (reduce ? 0 : Math.sin(time / 1700) * width * 0.18);
        pointer.ty = height / 2 + (reduce ? 0 : Math.cos(time / 2300) * height * 0.14);
      }
      const ease = reduce ? 1 : pointer.inside ? 0.16 : 0.05;
      pointer.x += (pointer.tx - pointer.x) * ease;
      pointer.y += (pointer.ty - pointer.y) * ease;

      const radius = Math.min(width, height) * 0.4;
      const columns = Math.ceil(width / GAP) + 1;
      const rows = Math.ceil(height / GAP) + 1;
      const offsetX = (width - (columns - 1) * GAP) / 2;
      const offsetY = (height - (rows - 1) * GAP) / 2;
      context.fillStyle = ink;
      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const ax = offsetX + column * GAP;
          const ay = offsetY + row * GAP;
          const dx = ax - pointer.x;
          const dy = ay - pointer.y;
          const distance = Math.hypot(dx, dy);
          const near = Math.max(0, 1 - distance / radius);
          // Smoothstep, so the cluster has a soft edge rather than a ring.
          const pull = near * near * (3 - 2 * near);
          const push = pull * pull * 8;
          const x = ax + (distance ? (dx / distance) * push : 0);
          const y = ay + (distance ? (dy / distance) * push : 0);
          context.globalAlpha = 0.16 + pull * 0.7;
          context.beginPath();
          context.arc(x, y, 0.7 + pull * 0.9, 0, Math.PI * 2);
          context.fill();
        }
      }
      context.globalAlpha = 1;
      if (!reduce) frame = requestAnimationFrame(draw);
    };

    const move = (event: PointerEvent) => {
      if (!hover) return;
      const box = node.getBoundingClientRect();
      pointer.inside = true;
      pointer.tx = event.clientX - box.left;
      pointer.ty = event.clientY - box.top;
    };
    const leave = () => {
      pointer.inside = false;
    };

    const observer = new ResizeObserver(resize);
    resize();
    observer.observe(node);
    node.addEventListener("pointermove", move, { passive: true });
    node.addEventListener("pointerleave", leave);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", leave);
    };
  }, [active]);

  return <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full text-foreground" />;
}

/**
 * An image an assistant is making, from the moment it is asked for.
 *
 * The frame holds the image's shape from the start, so the transcript never
 * moves when it lands. While queued or generating, a field of dots ripples
 * where the image will be; refining lets the image through, blurred and
 * desaturated; complete brings it into focus as the field fades. The status
 * line rolls to each new state and is announced once, politely. A failure says
 * so, keeps whatever was made dimmed behind it, and offers to try again.
 */
export function ImageGeneration({
  children,
  status = "generating",
  prompt,
  resolution,
  aspectRatio = "1 / 1",
  progress,
  statusText,
  onRetry,
  className,
}: ImageGenerationProps) {
  const working = status === "queued" || status === "generating" || status === "refining";
  const text = statusText ?? STATUS_TEXT[status];

  return (
    <figure
      data-slot="image-generation"
      data-status={status}
      aria-busy={working || undefined}
      className={cn("w-full max-w-sm", className)}
    >
      <div
        role="img"
        aria-label={prompt ? `${text}: ${prompt}` : text}
        style={{ aspectRatio }}
        className="relative isolate overflow-hidden rounded-xl border border-border bg-muted"
      >
        <div
          className={cn(
            "absolute inset-0 transition-[opacity,filter,scale] duration-data ease-standard *:size-full *:object-cover",
            status === "complete" && "blur-0 scale-100 opacity-100",
            status === "refining" && "scale-[1.02] opacity-70 blur-md saturate-50",
            status === "error" && "opacity-25 blur-sm saturate-0",
            (status === "queued" || status === "generating") && "scale-[1.04] opacity-0 blur-xl",
          )}
        >
          {children}
        </div>

        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-data ease-standard",
            status === "refining" ? "opacity-40" : working ? "opacity-100" : "opacity-0",
          )}
        >
          <DotField active={working} />
        </div>

        {/* Chrome over an image: fixed black and white, not theme tokens. */}
        {resolution ? (
          <span className="absolute end-2 top-2 rounded-full bg-black/55 px-2 py-0.5 font-mono text-caption-2-semibold text-white tnum backdrop-blur-sm">
            {resolution}
          </span>
        ) : null}

        {status === "error" ? (
          <span className="absolute inset-0 grid animate-fade-in place-items-center text-destructive-strong">
            <CircleAlert aria-hidden className="size-6" />
          </span>
        ) : null}

        {working && progress !== undefined ? (
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-black/20">
            <span
              className="block h-full bg-primary transition-[width] duration-enter ease-standard"
              style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
            />
          </span>
        ) : null}
      </div>

      <figcaption className="mt-2.5 flex flex-col gap-0.5 px-0.5">
        <span
          aria-live="polite"
          className={cn(
            "flex items-center gap-2 overflow-hidden text-body-2-medium",
            status === "error" ? "text-destructive-strong" : "text-foreground",
          )}
        >
          {working ? (
            <span
              aria-hidden
              className="grid size-3.5 animate-spin grid-cols-2 gap-0.5 [animation-duration:2.4s]"
            >
              <span className="rounded-[1px] bg-current" />
              <span className="rounded-[1px] bg-current opacity-50" />
              <span className="rounded-[1px] bg-current opacity-50" />
              <span className="rounded-[1px] bg-current" />
            </span>
          ) : null}
          <span key={status} className={cn("animate-roll-in", working && "text-sweep")}>
            {text}
            {working && progress !== undefined ? ` · ${Math.round(progress)}%` : ""}
          </span>
        </span>
        {prompt ? (
          <span className="truncate text-caption-1-regular text-muted-foreground">“{prompt}”</span>
        ) : null}
        {status === "error" && onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-1.5 -ms-2 flex h-8 w-fit cursor-pointer items-center gap-1.5 rounded-md px-2 text-body-2-medium text-foreground hover:bg-accent"
          >
            <RotateCcw aria-hidden className="size-3.5" />
            Try again
          </button>
        ) : null}
      </figcaption>
    </figure>
  );
}
