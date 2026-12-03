"use client";

import { useRef, type ComponentProps } from "react";

import { cn } from "../../lib/cn";
import { SHADER_LIB, useShader } from "../../lib/shader";

export interface BeamsProps extends Omit<ComponentProps<"div">, "children"> {
  /** Three CSS colours the beams are drawn from, blended between. Defaults to the accent, cyan and peach. */
  colors?: readonly [string, string, string];
  /** Beams in the fan, up to 48. */
  count?: number;
  /** Width of the fan in radians: 0.6 is a narrow cone, 1.6 a wide spray. */
  spread?: number;
  /** Strength of the light. 1 is the default; 2 floods the top of the section. */
  intensity?: number;
  /** Pace of the beams. 1 is the default; 0 holds them still. */
  speed?: number;
}

const FRAGMENT = /* glsl */ `${SHADER_LIB}
uniform vec3 uColor0;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform float uCount;
uniform float uSpread;
uniform float uIntensity;

const float TAU = 6.2831853;

// Each beam takes one of the three colours, with only a narrow blend between
// them: a beam halfway between cyan and peach would average to grey.
vec3 ramp(float t) {
  vec3 color = mix(uColor0, uColor1, smoothstep(0.28, 0.38, t));
  return mix(color, uColor2, smoothstep(0.66, 0.76, t));
}

void main() {
  float aspect = uResolution.x / uResolution.y;
  // Measured in section heights, from the top edge down.
  vec2 p = vec2(vUv.x * aspect, 1.0 - vUv.y);
  // The light sits above the section, so the beams arrive already fanned out.
  vec2 source = vec2(0.5 * aspect, -0.42);
  vec2 d = p - source;
  float angle = atan(d.x, d.y);
  float reach = length(d) + source.y;

  vec3 light = vec3(0.0);
  float amount = 0.0;

  for (int i = 0; i < 48; i++) {
    if (float(i) >= uCount) break;
    float fi = float(i);
    float hAngle = hash11(fi * 1.31 + 0.17);
    float hWidth = hash11(fi * 2.77 + 3.1);
    float hPhase = hash11(fi * 4.13 + 7.7);
    float hColor = hash11(fi * 5.91 + 11.3);
    float hLength = hash11(fi * 7.37 + 13.9);

    // Each beam lives its own cycle: brightens, holds, dims, rests in the dark.
    float cycle = 7.0 + hLength * 7.0;
    float phase = fract(uTime / cycle + hPhase);
    float life = smoothstep(0.0, 0.2, phase) * (1.0 - smoothstep(0.55, 0.82, phase));
    if (life <= 0.0) continue;

    float theta = (hAngle - 0.5) * uSpread + sin(uTime * (0.12 + hLength * 0.18) + hPhase * TAU) * 0.018;
    // Width is an angle, so a beam widens the further it travels, as a shaft of light does.
    float width = mix(0.005, 0.034, hWidth * hWidth);
    float off = (angle - theta) / width;
    float core = exp(-off * off * 2.2);
    float halo = exp(-off * off * 0.09) * 0.16;

    float along = reach / mix(0.6, 1.3, hLength);
    float fall = smoothstep(-0.04, 0.1, along) * (1.0 - smoothstep(0.25, 1.0, along));
    if (fall <= 0.0) continue;

    // Light pulsing down the beam, away from the source.
    float flow = 0.72 + 0.28 * sin(along * 20.0 - uTime * 1.7 + hPhase * TAU);
    float beam = (core + halo) * fall * fall * life * flow;
    light += ramp(hColor) * beam;
    amount += beam;
  }

  // Dust hanging in the light, drifting slowly downward.
  float dust = fbm(vec2(p.x * 2.6, p.y * 1.4 - uTime * 0.035));
  light *= 0.6 + 0.8 * dust;
  amount *= 0.6 + 0.8 * dust;

  // Where the beams leave the top edge, a soft hot spot.
  float hot = exp(-length((p - vec2(source.x, 0.0)) * vec2(1.2, 3.2)) * 2.4) * 0.6;
  light += mix(uColor0, uColor1, 0.3) * hot;
  amount += hot;

  float edges = smoothstep(0.0, 0.08, vUv.x) * smoothstep(0.0, 0.08, 1.0 - vUv.x);
  float k = edges * uIntensity * 1.6;
  gl_FragColor = present(light * k, amount * k);
}
`;

const defaultColors = ["var(--primary)", "var(--chart-6)", "var(--peach)"] as const;

/**
 * Shafts of light fanning down from a glow above the section: the marketing
 * hero and the closing band, the two places Forme lets colour glow.
 *
 * A WebGL fragment shader. Each beam is a bright core inside a wide, faint halo,
 * measured as an angle from the source so it widens as it falls; it brightens,
 * holds and dims on its own cycle, sways a little, and carries light pulsing
 * away from the source, through dust that drifts in the beams. Overlapping beams
 * bloom towards white on a dark theme and read as tinted glass on a light one.
 * It draws only while on screen, at most thirty frames a second, and holds one
 * still frame under reduced motion; a CSS glow stands in until WebGL is ready,
 * and for good where it is missing.
 */
export function Beams({
  colors = defaultColors,
  count = 18,
  spread = 1.1,
  intensity = 1,
  speed = 1,
  className,
  ...props
}: BeamsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useShader(canvasRef, {
    fragment: FRAGMENT,
    colors: { uColor0: colors[0], uColor1: colors[1], uColor2: colors[2] },
    values: { uCount: Math.min(48, Math.max(0, count)), uSpread: spread, uIntensity: intensity },
    speed,
    stillTime: 4.2,
  });

  return (
    <div
      aria-hidden="true"
      data-slot="beams"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      {...props}
    >
      <canvas ref={canvasRef} className="peer absolute inset-0 size-full" />
      <div
        className="absolute inset-0 opacity-60 transition-opacity duration-enter ease-entrance peer-data-[ready]:opacity-0"
        style={{
          backgroundImage: `radial-gradient(ellipse 45% 70% at 50% 0%, color-mix(in oklab, ${colors[0]} 45%, transparent), transparent 70%)`,
        }}
      />
    </div>
  );
}
