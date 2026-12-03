"use client";

import { useRef, type ComponentProps } from "react";

import { cn } from "../../lib/cn";
import { SHADER_LIB, useShader } from "../../lib/shader";

export interface AuroraProps extends Omit<ComponentProps<"div">, "children"> {
  /**
   * Three CSS colours: the hem of each curtain, its body, and the faint tops.
   * Defaults to teal, the accent and violet.
   */
  colors?: readonly [string, string, string];
  /** Strength of the light. 1 is the default. */
  intensity?: number;
  /** Pace of the drift. 1 is the default; 0 holds it still. */
  speed?: number;
  /** Faint stars twinkling above the curtains. Drawn on a dark theme only. */
  stars?: boolean;
}

const FRAGMENT = /* glsl */ `${SHADER_LIB}
uniform vec3 uColor0;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform float uIntensity;
uniform float uStars;

void main() {
  float aspect = uResolution.x / uResolution.y;
  // Measured in section heights, from the top edge down.
  vec2 p = vec2(vUv.x * aspect, 1.0 - vUv.y);
  float t = uTime;

  vec3 light = vec3(0.0);
  float amount = 0.0;

  // Three curtains, one behind another. Further curtains recede upward, as
  // bands further away do in a real sky: higher, tighter in their folds, fainter.
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float x = p.x * (0.85 + fk * 0.3) + fk * 3.7;

    // The hem wanders as the field drifts, which is what reads as folding.
    float fold = fbm(vec2(x * 1.15 + t * 0.035, fk * 3.1 + t * 0.018));
    float hem = 0.36 - fk * 0.08 + (fold - 0.5) * (0.46 - fk * 0.1);
    float above = hem - p.y;

    // Each ray climbs to its own height, so the tops are ragged and dark sky
    // shows between one curtain and the next, rather than one solid wash.
    float height = 0.1 + 0.34 * noise(vec2((x + fold * 0.8) * 7.0 - t * 0.04, fk * 4.0 + 1.0));

    // A crisp lower hem, then light thinning upward the way a real aurora does.
    float curtain =
      smoothstep(-0.03 - fk * 0.035, 0.006, above) *
      exp(-max(above, 0.0) * (2.6 + fk * 1.2)) *
      (1.0 - smoothstep(height * 0.3, height, above));
    if (curtain < 0.002) continue;

    // Vertical rays through the curtain, sliding along it.
    float ray = noise(vec2((x + fold * 0.8) * 30.0 - t * (0.18 + fk * 0.07), fk * 9.0 + t * 0.12));
    ray = 0.3 + 0.7 * ray * ray;

    // Some stretches burn bright while others thin out, and they trade places slowly.
    float stretch = smoothstep(0.22, 0.72, fbm(vec2(x * 1.05 - t * 0.022, fk * 5.7 + 2.0)));

    float glow = curtain * ray * stretch * (1.0 - fk * 0.24);
    vec3 color = mix(uColor0, uColor1, smoothstep(0.0, 0.16, above));
    color = mix(color, uColor2, smoothstep(0.14, 0.42, above));
    light += color * glow;
    amount += glow;
  }

  // The sky lit faintly from below by the curtains.
  float sky = exp(-p.y * 2.2) * 0.12 * smoothstep(0.15, 0.7, fbm(vec2(p.x * 0.6 - t * 0.01, 4.0)));
  light += uColor1 * sky;
  amount += sky;

  // Stars, on a dark theme only, fading out towards the horizon.
  vec2 cell = floor(gl_FragCoord.xy / 2.5);
  float star = step(0.9972, hash21(cell));
  star *= 0.45 + 0.55 * sin(t * (1.2 + hash21(cell + 7.3) * 2.0) + hash21(cell + 1.7) * 30.0);
  star = max(star, 0.0) * uStars * (1.0 - uLight) * (1.0 - smoothstep(0.05, 0.6, p.y)) * 0.9;
  light += vec3(star);
  amount += star;

  float edges = smoothstep(0.0, 0.06, vUv.x) * smoothstep(0.0, 0.06, 1.0 - vUv.x);
  // On a light page the curtains are tinted glass, and glass this saturated wants a lighter hand.
  float k = edges * (1.0 - smoothstep(0.55, 0.95, p.y)) * uIntensity * mix(1.8, 1.1, uLight);
  gl_FragColor = present(light * k, amount * k);
}
`;

const defaultColors = ["var(--chart-2)", "var(--primary)", "var(--violet)"] as const;

/**
 * Aurora curtains hanging from the top of a section: the marketing hero and
 * the closing band, the two places Forme lets colour glow.
 *
 * A WebGL fragment shader. Three curtains hang one behind another, each with a
 * crisp lower hem that wanders as the field drifts, light fading upward from it
 * and shifting from the hem colour through the body to the tops, fine vertical
 * rays sliding along it, and stretches that brighten and thin out in turn. On a
 * dark theme the light glows and a few stars twinkle above it; on a light theme
 * it reads as tinted glass. It draws only while on screen, at most thirty frames
 * a second, and holds one still frame under reduced motion; a CSS glow stands in
 * until WebGL is ready, and for good where it is missing.
 */
export function Aurora({
  colors = defaultColors,
  intensity = 1,
  speed = 1,
  stars = true,
  className,
  ...props
}: AuroraProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useShader(canvasRef, {
    fragment: FRAGMENT,
    colors: { uColor0: colors[0], uColor1: colors[1], uColor2: colors[2] },
    values: { uIntensity: intensity, uStars: stars ? 1 : 0 },
    speed,
    stillTime: 18,
  });

  return (
    <div
      aria-hidden="true"
      data-slot="aurora"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      {...props}
    >
      <canvas ref={canvasRef} className="peer absolute inset-0 size-full" />
      <div
        className="absolute inset-0 opacity-50 transition-opacity duration-enter ease-entrance peer-data-[ready]:opacity-0"
        style={{
          backgroundImage: `radial-gradient(ellipse 70% 45% at 40% 15%, color-mix(in oklab, ${colors[0]} 40%, transparent), transparent 70%), radial-gradient(ellipse 60% 40% at 70% 10%, color-mix(in oklab, ${colors[2]} 35%, transparent), transparent 70%)`,
        }}
      />
    </div>
  );
}
