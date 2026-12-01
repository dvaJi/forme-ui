"use client";

import { ArrowUpRight, Globe } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip/tooltip";
import {
  Trace,
  TraceContent,
  TraceDescription,
  TraceItem,
  TraceRow,
  TraceTitle,
  TraceTrigger,
} from "../trace/trace";

export interface CitationSource {
  title: ReactNode;
  url?: string;
  /** Shown under the title. Derived from `url` when omitted. */
  domain?: string;
  /** Replaces the favicon: a document icon for a file, a logo. */
  icon?: ReactNode;
}

function hostOf(url?: string) {
  if (!url) return undefined;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}

/**
 * The source's own favicon, from its origin, falling back to a globe when it
 * has none or it fails to load. Read from the site itself rather than a
 * favicon service, so citing a page tells no third party what was cited.
 */
export function CitationFavicon({
  source,
  className,
}: {
  source: CitationSource;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  let origin: string | undefined;
  try {
    origin = source.url ? new URL(source.url).origin : undefined;
  } catch {
    origin = undefined;
  }

  return (
    <span
      aria-hidden
      className={cn(
        "grid size-4 shrink-0 place-items-center overflow-hidden rounded-sm text-muted-foreground [&_svg]:size-3.5",
        className,
      )}
    >
      {source.icon ??
        (origin && !broken ? (
          // A plain img: the source can be any site, and no loader config should be needed.
          // oxlint-disable-next-line nextjs/no-img-element
          <img
            src={`${origin}/favicon.ico`}
            alt=""
            width={16}
            height={16}
            referrerPolicy="no-referrer"
            onError={() => setBroken(true)}
            className="size-full object-contain"
          />
        ) : (
          <Globe />
        ))}
    </span>
  );
}

export interface CitationProps {
  /** The number shown, matching the source's place in the list. */
  index: number;
  source: CitationSource;
  className?: string;
}

/**
 * An inline marker in the text. Hovering or focusing it previews the source;
 * choosing it opens the source. Its name includes the number, so someone using
 * voice control can say the number they see.
 */
export function Citation({ index, source, className }: CitationProps) {
  const domain = source.domain ?? hostOf(source.url);
  const marker = cn(
    "mx-0.5 inline-grid h-4 min-w-4 -translate-y-px place-items-center rounded-sm bg-muted px-1 align-middle text-caption-2-semibold text-muted-foreground tnum no-underline hover:bg-brand-subtle hover:text-brand-strong",
    className,
  );

  return (
    <Tooltip>
      {/* `render` rather than asChild: asChild only merges onto a component, and a
          plain <a> or <button> would end up inside the trigger's own button. */}
      <TooltipTrigger
        render={
          source.url ? (
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`Source ${index}`}
            />
          ) : (
            <button type="button" aria-label={`Source ${index}`} />
          )
        }
        className={cn(marker, !source.url && "cursor-default")}
      >
        {index}
      </TooltipTrigger>
      <TooltipContent className="flex max-w-72 items-start gap-2 py-2">
        <CitationFavicon source={source} className="mt-px" />
        <span className="min-w-0">
          <span className="line-clamp-2 text-caption-1-medium text-foreground">{source.title}</span>
          {domain ? (
            <span className="block truncate text-caption-1-regular text-muted-foreground">
              {domain}
            </span>
          ) : null}
        </span>
      </TooltipContent>
    </Tooltip>
  );
}

/** Up to `limit` favicons, overlapped: how many places an answer drew on, at a glance. */
export function CitationStack({
  sources,
  limit = 3,
  className,
}: {
  sources: readonly CitationSource[];
  limit?: number;
  className?: string;
}) {
  return (
    <span aria-hidden className={cn("flex -space-x-1", className)}>
      {sources.slice(0, limit).map((source, index) => (
        <CitationFavicon
          key={index}
          source={source}
          className="size-5 rounded-full border border-border bg-card p-0.5"
        />
      ))}
    </span>
  );
}

export interface CitationsProps {
  sources: readonly CitationSource[];
  title?: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

/**
 * The sources under an answer: a Trace line — favicons, a count — that opens
 * into the numbered list, one linked line per source. Sources arriving while it is open slide in rather
 * than appear, so a list filling during a search reads as it happens.
 */
export function Citations({
  sources,
  title = "Sources",
  defaultOpen = false,
  className,
}: CitationsProps) {
  // Sources present when the list opens are measured into its opening; only
  // the ones that arrive while it is open animate themselves in.
  const [seen, setSeen] = useState(sources.length);

  return (
    <Trace data-slot="citations" className={cn("-mx-1.5", className)}>
      <TraceItem
        defaultOpen={defaultOpen}
        onOpenChange={(open) => {
          if (open) setSeen(sources.length);
        }}
      >
        <TraceTrigger className="w-fit text-muted-foreground hover:text-foreground">
          <CitationStack sources={sources} />
          <TraceTitle className="text-muted-foreground">{title}</TraceTitle>
          <span className="rounded-full bg-muted px-1.5 text-caption-2-semibold tnum">
            {sources.length}
          </span>
        </TraceTrigger>
        <TraceContent className="ps-0">
          <Trace label={typeof title === "string" ? title : "Sources"}>
            {sources.map((source, index) => {
              const domain = source.domain ?? hostOf(source.url);
              const row = (
                <>
                  <CitationFavicon source={source} className="relative" />
                  <span className="min-w-0 flex-1">
                    <TraceTitle className="block">{source.title}</TraceTitle>
                    {domain ? (
                      <TraceDescription className="block">{domain}</TraceDescription>
                    ) : null}
                  </span>
                  <span className="grid size-5 shrink-0 place-items-center rounded-sm bg-muted text-caption-2-semibold text-muted-foreground tnum">
                    {index + 1}
                  </span>
                  {source.url ? (
                    <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-text-tertiary" />
                  ) : null}
                </>
              );
              // Only the sources that arrive while the list is open animate in.
              return (
                <TraceItem key={index} className={index >= seen ? undefined : "animate-none"}>
                  {source.url ? (
                    <TraceRow asChild>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="gap-2.5 py-1.5 no-underline"
                      >
                        {row}
                      </a>
                    </TraceRow>
                  ) : (
                    <TraceRow className="gap-2.5 py-1.5">{row}</TraceRow>
                  )}
                </TraceItem>
              );
            })}
          </Trace>
        </TraceContent>
      </TraceItem>
    </Trace>
  );
}
