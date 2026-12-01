"use client";

import { useEffect, useRef } from "react";

import { cn } from "../../lib/cn";

export type VoiceOrbState = "idle" | "listening" | "thinking" | "speaking";

export interface VoiceOrbProps {
  state: VoiceOrbState;
  /** Input or output loudness, 0–1. The orb swells with it while listening or speaking. */
  level?: number;
  /**
   * A caller-owned analyser to read loudness from instead of `level`. The orb
   * samples it once per frame and never opens a microphone itself.
   */
  analyser?: AnalyserNode | null;
  /** Diameter in pixels. */
  size?: number;
  className?: string;
}

const label = {
  idle: "Voice assistant, idle",
  listening: "Voice assistant, listening",
  thinking: "Voice assistant, thinking",
  speaking: "Voice assistant, speaking",
} satisfies Record<VoiceOrbState, string>;

/**
 * How each state moves the liquid. Every value is eased toward on change, so
 * switching state is a glide, never a cut.
 *
 * speed  — how fast the liquid flows
 * swirl  — how hard it twists around the centre (thinking stirs)
 * ripple — how much loudness pushes waves through the rim (speaking)
 * inhale — how much loudness gathers light in the core (listening)
 * orbit  — a band of light circling the rim (thinking)
 * glow   — overall brightness (idle dims)
 */
const tuning = {
  idle: { speed: 0.35, swirl: 0.15, ripple: 0, inhale: 0, orbit: 0, glow: 0.78 },
  listening: { speed: 0.8, swirl: 0.3, ripple: 0.35, inhale: 1, orbit: 0, glow: 1 },
  thinking: { speed: 1.5, swirl: 1.4, ripple: 0, inhale: 0, orbit: 1, glow: 0.95 },
  speaking: { speed: 1, swirl: 0.45, ripple: 1, inhale: 0.2, orbit: 0, glow: 1 },
} satisfies Record<VoiceOrbState, Record<string, number>>;

type Tuning = (typeof tuning)[VoiceOrbState];
const knobs = Object.keys(tuning.idle) as (keyof Tuning)[];

const VERTEX = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`;

// A sphere of three pigments advected through warped noise. The silhouette
// breathes, loudness ripples its rim or gathers light in its core, and a fixed
// screen-space grain keeps the gradients from banding.
const FRAGMENT = `
precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_level;
uniform float u_swirl;
uniform float u_ripple;
uniform float u_inhale;
uniform float u_orbit;
uniform float u_glow;
uniform vec3 u_accent;
uniform vec3 u_violet;
uniform vec3 u_peach;

float hash(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
                 mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
                 mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm(vec3 p) {
  return noise(p) * 0.57 + noise(p * 2.03 + 7.2) * 0.28 + noise(p * 4.07 + 3.1) * 0.15;
}

void main() {
  float unit = min(u_resolution.x, u_resolution.y);
  vec2 p = (gl_FragCoord.xy * 2.0 - u_resolution) / unit;
  float t = u_time;
  float angle = atan(p.y, p.x);

  float wave = sin(angle * 3.0 + t * 2.3) * 0.5
             + sin(angle * 5.0 - t * 1.9) * 0.3
             + sin(angle * 7.0 + t * 3.1) * 0.2;
  float radius = 0.84 + sin(t * 0.9) * 0.008
               + u_level * (0.06 * u_ripple + 0.025 * u_inhale)
               + wave * u_level * u_ripple * 0.035;
  vec2 q = p / radius;
  float r2 = dot(q, q);
  float edge = 3.0 / (unit * radius);
  float alpha = 1.0 - smoothstep(1.0 - edge, 1.0, r2);
  if (alpha <= 0.0) { gl_FragColor = vec4(0.0); return; }

  vec3 n = vec3(q, sqrt(max(0.0, 1.0 - r2)));
  float twist = u_swirl * (t * 0.5 + (1.0 - r2) * 1.6);
  mat2 turn = mat2(cos(twist), -sin(twist), sin(twist), cos(twist));
  vec3 flow = vec3(turn * n.xy * 1.6, n.z * 1.3);
  flow.xy += vec2(sin(flow.y * 2.4 + t), cos(flow.x * 2.1 - t * 0.8)) * (0.25 + u_level * 0.3);
  vec3 warp = vec3(noise(flow + vec3(0.0, t * 0.5, t * 0.2)),
                   noise(flow + vec3(4.7, -t * 0.4, t * 0.6)),
                   noise(flow + vec3(t * 0.3, 9.2, -t * 0.5))) - 0.5;
  float a = fbm(flow + warp * 1.5 + vec3(t * 0.2, -t * 0.15, t * 0.25));
  float b = fbm(flow * 1.3 + warp * 1.2 + vec3(5.1, 1.7, t * 0.3));

  vec3 color = mix(u_accent * 0.2, u_accent, smoothstep(0.25, 0.65, a));
  color = mix(color, u_violet, smoothstep(0.45, 0.8, b) * 0.85);
  color = mix(color, u_peach, smoothstep(0.3, 0.6, a * b * 1.8) * 0.7);

  float diffuse = max(0.0, dot(n, normalize(vec3(-0.4, 0.6, 1.0))));
  color *= 0.55 + 0.55 * diffuse;
  vec3 light = mix(u_peach, vec3(1.0), 0.4);
  color += u_peach * pow(n.z, 3.0) * u_inhale * (0.1 + u_level * 0.4);
  float sweep = pow(max(0.0, cos(angle - t * 1.6)), 10.0);
  color += light * sweep * pow(1.0 - n.z, 1.5) * u_orbit;
  float rim = pow(1.0 - n.z, 3.0);
  color = mix(color, mix(u_violet, vec3(1.0), 0.35), rim * (0.35 + u_level * u_ripple * 0.3));
  float gleam = pow(max(0.0, dot(n, normalize(vec3(-0.45, 0.55, 1.0)))), 28.0);
  color += gleam * 0.35;
  color *= u_glow;
  color += (hash(vec3(gl_FragCoord.xy, 1.0)) - 0.5) * 0.03;
  gl_FragColor = vec4(clamp(color, 0.0, 1.0) * alpha, alpha);
}
`;

const UNIFORMS = [
  "u_resolution",
  "u_time",
  "u_level",
  "u_swirl",
  "u_ripple",
  "u_inhale",
  "u_orbit",
  "u_glow",
  "u_accent",
  "u_violet",
  "u_peach",
] as const;

type Uniforms = Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

function compile(gl: WebGLRenderingContext): Uniforms {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Could not allocate a voice orb shader.");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? "Could not compile the voice orb.");
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "Could not link the voice orb.");
  }
  // oxlint-disable-next-line react-hooks/rules-of-hooks -- WebGL's useProgram, not a hook.
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  return Object.fromEntries(
    UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Uniforms;
}

/** Root-mean-square loudness of the analyser's waveform, scaled so speech lands near 1. */
function loudness(analyser: AnalyserNode, sample: Uint8Array<ArrayBuffer>) {
  analyser.getByteTimeDomainData(sample);
  let sum = 0;
  for (const byte of sample) sum += ((byte - 128) / 128) ** 2;
  return Math.sqrt(sum / sample.length) * 3;
}

const clamp = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0);

/**
 * The presence of a voice assistant: a liquid sphere that drifts while idle,
 * draws light into its core as you speak, stirs while it thinks, and ripples
 * its rim with its own voice.
 *
 * A WebGL shader paints it in the theme's accent, violet and peach, read from
 * the tokens and re-read when the theme changes, so it rethemes like everything
 * else. Loudness comes from `level` or straight from an `AnalyserNode`, and is
 * smoothed in the render loop (fast attack, slow release, like a meter), so a
 * jittery 60fps stream costs no re-renders. The loop sleeps offscreen and in
 * background tabs. With reduced motion it draws one still frame per state.
 * Without WebGL, a static gradient sphere stands in.
 */
export function VoiceOrb({
  state,
  level = 0,
  analyser = null,
  size = 160,
  className,
}: VoiceOrbProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef({ state, level, analyser });
  const wake = useRef<() => void>(null);

  useEffect(() => {
    latest.current = { state, level, analyser };
    wake.current?.();
  });

  useEffect(() => {
    const element = root.current;
    const surface = canvas.current;
    const gl = surface?.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!element || !surface || !gl) return;

    let uniforms: Uniforms;
    try {
      uniforms = compile(gl);
    } catch {
      return;
    }

    const ink = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const probes = element.querySelectorAll<HTMLElement>("[data-orb-ink]");
    let palette: number[][] = [];
    const readPalette = () => {
      palette = Array.from(probes, (probe) => {
        if (!ink) return [0, 0, 0];
        // The canvas parses any CSS colour, oklch included, into sRGB bytes.
        ink.clearRect(0, 0, 1, 1);
        ink.fillStyle = getComputedStyle(probe).color;
        ink.fillRect(0, 0, 1, 1);
        const [r = 0, g = 0, b = 0] = ink.getImageData(0, 0, 1, 1).data;
        return [r / 255, g / 255, b / 255];
      });
    };
    readPalette();

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const current = { ...tuning[latest.current.state], level: 0 };
    let sample: Uint8Array<ArrayBuffer> | null = null;
    let time = Math.random() * 100;
    let last = 0;
    let frame = 0;
    let width = 0;
    let height = 0;
    let visible = true;
    let lost = false;

    const draw = (now: number) => {
      frame = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      const props = latest.current;
      const goal = tuning[props.state];
      const hearing = props.state === "listening" || props.state === "speaking";

      let input = props.level;
      if (props.analyser && hearing) {
        if (sample?.length !== props.analyser.fftSize) {
          sample = new Uint8Array(props.analyser.fftSize);
        }
        input = loudness(props.analyser, sample);
      }
      const target = hearing ? clamp(input) : 0;

      if (reduced.matches) {
        Object.assign(current, goal, { level: 0 });
      } else {
        const glide = 1 - Math.exp(-dt * 4);
        for (const knob of knobs) current[knob] += (goal[knob] - current[knob]) * glide;
        const rate = target > current.level ? 24 : 6;
        current.level += (target - current.level) * (1 - Math.exp(-dt * rate));
        time += dt * current.speed * (1 + current.level * 0.6);
      }
      element.style.setProperty("--orb-level", current.level.toFixed(3));

      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(width * ratio));
      const h = Math.max(1, Math.round(height * ratio));
      if (surface.width !== w || surface.height !== h) {
        surface.width = w;
        surface.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uniforms.u_resolution, w, h);
      gl.uniform1f(uniforms.u_time, time);
      gl.uniform1f(uniforms.u_level, current.level);
      gl.uniform1f(uniforms.u_swirl, current.swirl);
      gl.uniform1f(uniforms.u_ripple, current.ripple);
      gl.uniform1f(uniforms.u_inhale, current.inhale);
      gl.uniform1f(uniforms.u_orbit, current.orbit);
      gl.uniform1f(uniforms.u_glow, current.glow);
      gl.uniform3fv(uniforms.u_accent, palette[0] ?? [0, 0, 0]);
      gl.uniform3fv(uniforms.u_violet, palette[1] ?? [0, 0, 0]);
      gl.uniform3fv(uniforms.u_peach, palette[2] ?? [0, 0, 0]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!("ready" in element.dataset)) element.dataset.ready = "";

      const running = !reduced.matches && visible && !document.hidden;
      last = running ? now : 0;
      if (running) frame = requestAnimationFrame(draw);
    };

    const request = () => {
      if (!frame && !lost && visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    wake.current = request;

    const retheme = () => {
      readPalette();
      request();
    };
    const theme = new MutationObserver(retheme);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-mode", "data-theme"],
    });
    const resize = new ResizeObserver(([entry]) => {
      width = entry?.contentRect.width ?? 0;
      height = entry?.contentRect.height ?? 0;
      request();
    });
    resize.observe(surface);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      request();
    });
    intersection.observe(element);

    const onLost = (event: Event) => {
      event.preventDefault();
      lost = true;
      cancelAnimationFrame(frame);
      frame = 0;
      delete element.dataset.ready;
    };
    const onRestored = () => {
      try {
        uniforms = compile(gl);
        lost = false;
        request();
      } catch {
        // The static sphere underneath stays visible.
      }
    };
    surface.addEventListener("webglcontextlost", onLost);
    surface.addEventListener("webglcontextrestored", onRestored);
    document.addEventListener("visibilitychange", request);
    reduced.addEventListener("change", request);
    scheme.addEventListener("change", retheme);

    return () => {
      cancelAnimationFrame(frame);
      wake.current = null;
      theme.disconnect();
      resize.disconnect();
      intersection.disconnect();
      surface.removeEventListener("webglcontextlost", onLost);
      surface.removeEventListener("webglcontextrestored", onRestored);
      document.removeEventListener("visibilitychange", request);
      reduced.removeEventListener("change", request);
      scheme.removeEventListener("change", retheme);
    };
  }, []);

  return (
    <div
      ref={root}
      role="img"
      aria-label={label[state]}
      data-slot="voice-orb"
      data-state={state}
      className={cn("group/orb relative isolate shrink-0", className)}
      style={{ width: size, height: size }}
    >
      {/* The halo: the orb's light on the surface around it, swelling with the voice. */}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 scale-[calc(1.3+var(--orb-level,0)*0.35)] rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--primary)_35%,transparent),transparent_65%)] opacity-60 blur-2xl transition-opacity duration-enter ease-standard group-data-[state=idle]/orb:opacity-25"
      />
      {/* Stands in until the first frame, and for good where WebGL is unavailable. */}
      <span
        aria-hidden
        className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--peach),var(--primary)_45%,color-mix(in_oklch,var(--primary)_20%,black))] transition-opacity duration-enter ease-standard group-data-[ready]/orb:opacity-0"
      />
      <canvas
        ref={canvas}
        aria-hidden
        className="absolute inset-0 size-full opacity-0 transition-opacity duration-enter ease-standard group-data-[ready]/orb:opacity-100"
      />
      <span hidden data-orb-ink style={{ color: "var(--primary)" }} />
      <span hidden data-orb-ink style={{ color: "var(--violet)" }} />
      <span hidden data-orb-ink style={{ color: "var(--peach)" }} />
    </div>
  );
}
