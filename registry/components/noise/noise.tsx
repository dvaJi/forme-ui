import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";

export interface NoiseProps extends Omit<ComponentProps<"div">, "children"> {
  /** How strongly the grain shows, 0–1. */
  opacity?: number;
  /** Fineness of the grain. Higher is finer; 0.5 is coarse, 1 is close to film. */
  frequency?: number;
}

/**
 * The grain tile: fractal noise, desaturated and pushed to high contrast so it
 * has both light and dark specks. Fractal noise averages mid grey, and mid grey
 * is invisible under a blend mode like `overlay`, so the contrast is what makes
 * it show; drawn at low opacity with no blend mode, the specks read on a white
 * surface and a black one alike. `stitchTiles` makes the tile repeat seamlessly.
 */
function grainTile(frequency: number) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='${frequency}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='2.4 0 0 0 -0.7 2.4 0 0 0 -0.7 2.4 0 0 0 -0.7 0 0 0 0 1'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, "%3C").replace(/>/g, "%3E")}")`;
}

/**
 * Film grain over a surface: it takes the digital flatness off a hero, a card
 * or a whole page, and breaks up banding in a gradient.
 *
 * One small SVG tile repeated as a background image, so the browser renders the
 * noise once however large the surface is. It has no colour of its own, so it
 * follows the theme for free, renders on the server and never moves.
 */
export function Noise({ opacity = 0.12, frequency = 0.8, className, style, ...props }: NoiseProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="noise"
      className={cn("pointer-events-none absolute inset-0", className)}
      style={{
        ...style,
        opacity,
        backgroundImage: grainTile(frequency),
        backgroundSize: "240px 240px",
      }}
      {...props}
    />
  );
}
