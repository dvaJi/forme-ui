"use client";

import { useRef, type ComponentProps, type ReactNode } from "react";

import { cn } from "../../lib/cn";
import { SHADER_LIB, useShader } from "../../lib/shader";

export interface RippleProps extends Omit<ComponentProps<"div">, "children"> {
  /**
   * The thing the pulses leave from, such as a button. It sits exactly on
   * `origin` and stays interactive. It can move in time with the waves by reading
   * `--ripple-beat`: 1 the moment a pulse leaves, falling to 0 before the next.
   */
  children?: ReactNode;
  /**
   * Two CSS colours: the light on each crest, and the tint in the trough
   * behind it. Defaults to the accent and violet.
   */
  colors?: readonly [string, string];
  /** Seconds between pulses. */
  interval?: number;
  /**
   * Where the pulses start, in percent of the frame from the top left. Put it on
   * the thing it points at: the waves should visibly leave that control.
   */
  origin?: { x: number; y: number };
  /** The field of dots the waves travel through. Off, only the waves are drawn. */
  surface?: boolean;
  /** Strength of the light. 1 is the default. */
  intensity?: number;
  /** Pace of the waves. 1 is the default; 0 holds them still. */
  speed?: number;
}

const FRAGMENT = /* glsl */ `${SHADER_LIB}
uniform vec3 uColor0;
uniform vec3 uColor1;
uniform vec3 uDot;
uniform float uInterval;
uniform float uOriginX;
uniform float uOriginY;
uniform float uSurface;
uniform float uIntensity;

// One pulse: a short train of waves under an envelope that travels outward,
// widens and weakens with age, so every pulse visibly leaves and dies out.
float packet(float r, float age) {
  float front = age * 0.55;
  float width = 0.035 + age * 0.035;
  float x = (r - front) / width;
  return exp(-age * 1.15) * exp(-x * x) * cos((r - front) * 44.0);
}

// The water's height at a distance from the source: every pulse still in flight.
float height(float r, float cycle) {
  float h = 0.0;
  for (int k = 0; k < 4; k++) h += packet(r, cycle + float(k) * uInterval);
  return h;
}

void main() {
  // Measured in short sides from the centre, so the rings stay round at any shape.
  float shortSide = min(uResolution.x, uResolution.y);
  vec2 origin = vec2(uOriginX, 1.0 - uOriginY) * uResolution;
  vec2 p = (gl_FragCoord.xy - origin) / shortSide;
  float r = length(p);
  vec2 dir = p / max(r, 0.0001);
  float cycle = mod(uTime, uInterval);

  float h = height(r, cycle);
  float slope = (height(r + 0.002, cycle) - height(r - 0.002, cycle)) / 0.004 / 44.0;

  // The surface: a field of dots the wave travels through. Each dot is pushed
  // along the slope, as water bends what lies under it, and swells on a crest.
  float spacing = shortSide / 26.0;
  vec2 q = gl_FragCoord.xy + dir * slope * spacing * 0.5;
  vec2 offset = (fract(q / spacing) - 0.5) * spacing;
  float radius = spacing * (0.06 + max(h, 0.0) * 0.1);
  float dots = smoothstep(radius + 1.0, radius - 0.5, length(offset));
  dots *= uSurface * (1.0 - smoothstep(0.15, 0.85, r));

  // Light on the water: crests catch the light, troughs hold a tint, and the
  // steep faces between them shine.
  float crest = max(h, 0.0);
  float trough = max(-h, 0.0);
  float sheen = abs(slope);
  vec3 light = uColor0 * (crest * 1.3 + sheen * 0.35) + uColor1 * trough * 0.55;
  float amount = crest * 1.3 + sheen * 0.35 + trough * 0.55;

  // Dots are quiet until a wave lights them.
  float lit = clamp(crest * 2.5, 0.0, 1.0);
  float dot = dots * (0.32 + 1.4 * crest);
  light += mix(uDot, uColor0, lit) * dot;
  amount += dot;

  // The beat at the source each time a pulse leaves.
  // A sharp flash that blooms outward a little and falls away before the next.
  float beat = exp(-cycle * 6.0);
  float bloom = 140.0 / (1.0 + cycle * 6.0);
  float source = exp(-r * r * bloom) * (0.25 + 1.4 * beat) + exp(-r * 6.0) * 0.35 * beat;
  light += mix(uColor0, uColor1, 0.25) * source;
  amount += source;

  float k = uIntensity * mix(1.6, 1.1, uLight);
  gl_FragColor = present(light * k, amount * k);
}
`;

const defaultColors = ["var(--primary)", "var(--violet)"] as const;

/**
 * Pulses of waves leaving the centre like drops falling into still water:
 * behind a single call to action, an empty state, a microphone that is
 * listening.
 *
 * A WebGL fragment shader. At every beat the source flashes and sends out a
 * short train of waves that widens and weakens as it travels. The waves move
 * through a faint field of dots, pushing each along the slope the way water
 * bends what lies beneath it and lighting it as the crest passes, which is what
 * makes it read as a ripple rather than a set of circles. It draws only while
 * on screen, at most thirty frames a second, and holds one still frame under
 * reduced motion; faint CSS rings stand in until WebGL is ready, and for good
 * where it is missing. Children sit on the source and can beat with it.
 */
export function Ripple({
  colors = defaultColors,
  interval = 1.4,
  origin = { x: 50, y: 50 },
  surface = true,
  intensity = 1,
  speed = 1,
  className,
  children,
  ...props
}: RippleProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sourceRef = useRef<HTMLDivElement>(null);
  const period = Math.max(0.5, interval);
  useShader(canvasRef, {
    fragment: FRAGMENT,
    colors: { uColor0: colors[0], uColor1: colors[1], uDot: "var(--muted-foreground)" },
    values: {
      uInterval: period,
      uOriginX: origin.x / 100,
      uOriginY: origin.y / 100,
      uSurface: surface ? 1 : 0,
      uIntensity: intensity,
    },
    speed,
    stillTime: 0.6,
    // The same curve as the flash in the shader, on the same clock, written
    // straight to the DOM so the source beats with the waves and React never re-renders.
    onFrame: (time) =>
      sourceRef.current?.style.setProperty(
        "--ripple-beat",
        Math.exp(-(time % period) * 6).toFixed(3),
      ),
  });

  return (
    <div
      data-slot="ripple"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      {...props}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="peer absolute inset-0 size-full" />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-40 transition-opacity duration-enter ease-entrance peer-data-[ready]:opacity-0"
        style={{
          backgroundImage: `repeating-radial-gradient(circle at ${origin.x}% ${origin.y}%, transparent 0 44px, color-mix(in oklab, ${colors[0]} 45%, transparent) 46px 47px)`,
        }}
      />
      {children != null ? (
        <div
          ref={sourceRef}
          data-slot="ripple-source"
          className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${origin.x}%`, top: `${origin.y}%` }}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
