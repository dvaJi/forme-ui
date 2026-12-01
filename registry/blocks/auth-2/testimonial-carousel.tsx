"use client";

import { useState } from "react";

import { cn } from "../../lib/cn";

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

/**
 * A row of quotes with the current one centred and its neighbours dimmed at the
 * edges. Dots move between them; there is no autoplay, because text that moves
 * while someone is reading it is the wrong kind of motion on a sign-in page.
 */
export function TestimonialCarousel({
  testimonials,
  className,
}: {
  testimonials: Testimonial[];
  className?: string;
}) {
  // Opens on the middle quote, so there is a neighbour on both sides from the start.
  const [index, setIndex] = useState(Math.floor(testimonials.length / 2));

  return (
    <section
      aria-roledescription="carousel"
      aria-label="What customers say"
      className={cn("grid gap-5", className)}
    >
      <div className="overflow-hidden">
        <ul
          // The leading inset is half the frame minus half a card, so the current
          // card sits in the centre; each step moves one card plus the gap.
          className="flex w-max gap-4 ps-[calc(50%-9rem)] transition-transform duration-enter ease-standard"
          style={{ transform: `translateX(calc(${index} * -19rem))` }}
        >
          {testimonials.map((testimonial, position) => {
            const current = position === index;
            return (
              <li
                key={testimonial.name}
                aria-roledescription="slide"
                aria-label={`${position + 1} of ${testimonials.length}`}
                aria-hidden={!current}
                inert={!current}
                className={cn(
                  "flex w-72 shrink-0 flex-col justify-between gap-8 rounded-xl border border-border bg-card lit edge p-5 transition-opacity duration-enter ease-standard",
                  !current && "opacity-40",
                )}
              >
                <blockquote className="text-body-medium text-pretty">
                  <p>{testimonial.quote}</p>
                </blockquote>
                <p className="grid">
                  <span className="text-body-semibold">{testimonial.name}</span>
                  <span className="text-caption-1-regular text-muted-foreground">
                    {testimonial.role}
                  </span>
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex justify-center gap-1">
        {testimonials.map((testimonial, position) => (
          <button
            key={testimonial.name}
            type="button"
            aria-label={`Show testimonial ${position + 1}`}
            aria-current={position === index}
            onClick={() => setIndex(position)}
            className="grid size-6 place-items-center rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span
              className={cn(
                "h-1.5 rounded-full transition-[width] duration-standard ease-standard",
                position === index ? "w-4 bg-foreground" : "w-1.5 bg-text-disabled",
              )}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
