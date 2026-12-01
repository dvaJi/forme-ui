import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";
import { Loader } from "../loader/loader";

export { MessageCollapsible } from "./message-collapsible";
export type { MessageCollapsibleProps } from "./message-collapsible";

export type MessageFrom = "user" | "assistant";

export interface MessageProps extends ComponentProps<"article"> {
  from: MessageFrom;
  /** Rises into place when it mounts. Set it on messages that arrive, not on loaded history. */
  animate?: boolean;
}

/**
 * One turn of a conversation, assembled from parts:
 *
 * ```tsx
 * <Message from="assistant">
 *   <MessageAvatar>F</MessageAvatar>
 *   <MessageContent>
 *     <MessageHeader>Forme · 9:41</MessageHeader>
 *     <MessageBubble>…</MessageBubble>
 *     <MessageFooter>…actions</MessageFooter>
 *   </MessageContent>
 * </Message>
 * ```
 *
 * The side is decided once, on `Message`, and every part reads it from CSS (the
 * row's `data-from`), not from a React context — so the parts are plain server
 * components, and a part works anywhere inside a message without a provider.
 * The person's turn sits on the right with its avatar mirrored; an assistant's
 * on the left.
 *
 * For the common case, ChatMessage is this, pre-assembled. Reach for these
 * parts when a row needs something it does not have: a header with a
 * timestamp, a run of grouped bubbles, an error bubble, a "show more".
 *
 * MessageScroller finds these rows by their `data-slot`, so its rail works
 * with either.
 */
export function Message({ from, animate, className, ...props }: MessageProps) {
  return (
    <article
      data-slot="message"
      data-from={from}
      aria-label={from === "user" ? "You said" : "Assistant said"}
      className={cn(
        "group/message flex w-full items-start gap-2.5 data-[from=user]:flex-row-reverse",
        // Rises from its own corner, the way a sent message leaves the composer.
        animate && "animate-enter origin-bottom-left data-[from=user]:origin-bottom-right",
        className,
      )}
      {...props}
    />
  );
}

/** Consecutive messages from one side, held closer together than separate turns. */
export function MessageGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="message-group" className={cn("flex flex-col gap-1.5", className)} {...props} />
  );
}

export interface MessageAvatarProps extends ComponentProps<"div"> {
  /** Keeps the avatar's space but draws nothing, so a group's bubbles stay aligned. */
  placeholder?: boolean;
}

/** An image, initials or an icon. */
export function MessageAvatar({ placeholder, className, ...props }: MessageAvatarProps) {
  return (
    <div
      data-slot="message-avatar"
      aria-hidden={placeholder || undefined}
      className={cn(
        "grid size-7 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-card text-caption-2-semibold text-muted-foreground [&_img]:size-full [&_img]:object-cover [&_svg]:size-4",
        placeholder && "invisible",
        className,
      )}
      {...props}
    />
  );
}

/** The column beside the avatar: header, bubbles, footer. */
export function MessageContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="message-content"
      className={cn(
        "flex min-w-0 flex-1 flex-col items-start gap-1 group-data-[from=user]/message:items-end",
        className,
      )}
      {...props}
    />
  );
}

/** A name, a time, a model — the quiet line above the bubble. */
export function MessageHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="message-header"
      className={cn(
        "flex items-center gap-1.5 px-1 text-caption-1-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Actions under the message. They rest at low contrast and come forward on
 * hover or focus, but they are always there, so touch and keyboard reach them
 * without a hover state.
 */
export function MessageFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="message-footer"
      className={cn(
        "flex min-h-7 items-center gap-0.5 text-caption-1-regular text-muted-foreground opacity-60 transition-opacity group-hover/message:opacity-100 focus-within:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

/**
 * auto    — the person's turn in a filled bubble, the assistant's as open prose
 * soft    — a muted bubble, for either side
 * outline — a hairline bubble on the card
 * plain   — no surface: full-width prose
 * danger  — a failed turn, in the destructive tint
 */
export type MessageBubbleVariant = "auto" | "soft" | "outline" | "plain" | "danger";

export interface MessageBubbleProps extends ComponentProps<"div"> {
  variant?: MessageBubbleVariant;
}

const bubble = "max-w-[85%] rounded-2xl px-3.5 py-2.5";

const variants: Record<MessageBubbleVariant, string> = {
  auto: cn(
    "group-data-[from=user]/message:max-w-[85%] group-data-[from=user]/message:rounded-2xl group-data-[from=user]/message:bg-secondary group-data-[from=user]/message:px-3.5 group-data-[from=user]/message:py-2.5 group-data-[from=user]/message:text-secondary-foreground",
    "w-full group-data-[from=user]/message:w-auto",
  ),
  soft: cn(bubble, "bg-muted"),
  outline: cn(bubble, "border border-border bg-card"),
  plain: "w-full",
  danger: cn(bubble, "bg-destructive-subtle text-destructive-strong"),
};

/**
 * The words. Bubbles take a tail corner on the speaker's side, so a run of
 * them reads as one voice.
 */
export function MessageBubble({ variant = "auto", className, ...props }: MessageBubbleProps) {
  return (
    <div
      data-slot="message-bubble"
      data-variant={variant}
      className={cn(
        "min-w-0 text-body-regular text-foreground [&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1 [&_code]:py-px [&_code]:text-[0.8125rem] [&_ol]:list-decimal [&_ol]:ps-5 [&_p+p]:mt-3 [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-muted [&_pre]:p-3 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:ps-5",
        variants[variant],
        "group-data-[from=assistant]/message:rounded-es-md group-data-[from=user]/message:rounded-ee-md",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A line across the conversation that belongs to neither side: a date, "Context
 * compacted", "Switched to Forge 1".
 */
export function MessageMarker({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="message-marker"
      role="note"
      className={cn(
        "flex items-center gap-3 text-caption-1-medium text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border",
        className,
      )}
      {...props}
    >
      <span className="shrink-0">{children}</span>
    </div>
  );
}

export interface MessageTypingProps {
  /** What a screen reader hears. */
  label?: string;
  className?: string;
}

/** The assistant is composing. Put it inside a bubble so it takes that bubble's shape. */
export function MessageTyping({ label = "Responding", className }: MessageTypingProps) {
  return (
    <span data-slot="message-typing" className={cn("inline-flex h-6 items-center", className)}>
      <Loader variant="dots" label={label} className="text-muted-foreground" />
    </span>
  );
}
