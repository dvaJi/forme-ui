import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

/**
 * A full-screen WebGL fragment shader behind content, for the backgrounds that
 * CSS cannot draw: light that blooms, curtains that fold.
 *
 * The hook owns everything that is the same for every such background: one
 * triangle covering the canvas, colours resolved from CSS (tokens, `oklch()`,
 * `color-mix()` alike) and re-resolved when the theme flips, thirty frames a
 * second at most, a capped pixel count, a pause while off screen or in a hidden
 * tab, and a single still frame under reduced motion. A component brings only
 * its fragment shader and its numbers.
 *
 * Every fragment shader gets `uResolution`, `uTime` and `uLight` (1 on a light
 * theme, 0 on a dark one), plus `SHADER_LIB`: noise, and `present()`, which
 * turns accumulated light into a colour that reads on either theme.
 */

/** Noise and the shared output step. Prepend to a fragment shader's body. */
export const SHADER_LIB = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform float uTime;
uniform float uLight;

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    amplitude *= 0.5;
  }
  return value;
}

// Light accumulated as colour x amount, and the amount alone. On a dark theme
// the light is tone mapped and glows, blooming towards white where beams
// overlap instead of clipping into neon. On a light theme added light would
// vanish into the page, so the average colour is laid on with the amount as
// its alpha instead: the same shapes, as tinted glass. A little dither keeps
// these low-frequency gradients from banding.
vec4 present(vec3 light, float amount) {
  vec3 glow = vec3(1.0) - exp(-light);
  float glowAlpha = max(glow.r, max(glow.g, glow.b));
  float paintAlpha = 1.0 - exp(-amount);
  vec3 paint = amount > 0.0001 ? light / amount : vec3(0.0);
  float alpha = mix(glowAlpha, paintAlpha, uLight);
  vec3 rgb = mix(glow, paint * paintAlpha, uLight);
  float dither = (hash21(gl_FragCoord.xy + fract(uTime) * 61.7) - 0.5) / 96.0;
  alpha = clamp(alpha + dither, 0.0, 1.0);
  return vec4(min(clamp(rgb + dither, 0.0, 1.0), vec3(alpha)), alpha);
}
`;

const VERTEX = /* glsl */ `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAME_MS = 1000 / 30;
// Soft light gains nothing from a 4K buffer; this keeps a full-screen hero cheap.
const MAX_PIXELS = 1_200_000;

export interface ShaderOptions {
  /** The fragment shader, starting with `SHADER_LIB`. */
  fragment: string;
  /** CSS colours by uniform name, e.g. `{ uColor0: "var(--primary)" }`. */
  colors: Record<string, string>;
  /** Number uniforms by name. Read every frame, so changing one never restarts the shader. */
  values: Record<string, number>;
  /** Seconds of shader time per second. */
  speed: number;
  /** The moment drawn first, and the one held under reduced motion: pick one where the scene is lit. */
  stillTime: number;
  /**
   * Called with the shader's clock after every frame, so things outside the
   * canvas can move in time with it. Write to the DOM here, not to state.
   */
  onFrame?: (time: number) => void;
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  console.error("[forme] shader failed to compile:", gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
  return null;
}

/**
 * Draws `fragment` into the canvas behind `ref`. Sets `data-ready` on the canvas
 * after the first frame, so a CSS fallback beside it (`peer-data-[ready]:`) can
 * step aside; if WebGL is missing the attribute never comes and the fallback stays.
 */
export function useShader(ref: RefObject<HTMLCanvasElement | null>, options: ShaderOptions) {
  // Props flow in through a ref, so the effect below runs once per canvas and a
  // changed number never restarts the shader. New colours ask it to re-resolve.
  const latest = useRef(options);
  const recolor = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    const before = Object.entries(latest.current.colors).join("|");
    latest.current = options;
    if (Object.entries(options.colors).join("|") !== before) recolor.current();
  });

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!canvas || !gl) return;

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, latest.current.fragment);
    const program = gl.createProgram();
    const dispose = () => {
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
    if (!vertex || !fragment || !program) return dispose;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return dispose;
    // WebGL, not a React hook: the name only looks like one.
    // oxlint-disable-next-line react/hooks
    gl.useProgram(program);

    // One triangle larger than the screen: no seam down a diagonal, one fewer vertex.
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const locations = new Map<string, WebGLUniformLocation | null>();
    const at = (name: string) => {
      if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
      return locations.get(name) ?? null;
    };

    // Any CSS colour to sRGB: let the browser compute it on the canvas, then
    // paint it into one pixel and read it back, which handles oklch and
    // color-mix without a colour library.
    const scratch = document.createElement("canvas").getContext("2d", {
      willReadFrequently: true,
    });
    const resolve = (value: string): [number, number, number] => {
      if (!scratch) return [1, 1, 1];
      canvas.style.color = value;
      const computed = getComputedStyle(canvas).color;
      canvas.style.color = "";
      scratch.clearRect(0, 0, 1, 1);
      scratch.fillStyle = "#000";
      scratch.fillStyle = computed;
      scratch.fillRect(0, 0, 1, 1);
      const [r = 0, g = 0, b = 0] = scratch.getImageData(0, 0, 1, 1).data;
      return [r / 255, g / 255, b / 255];
    };

    let colorsStale = true;
    let sizeStale = true;
    let scale = 1;
    let time = latest.current.stillTime;
    let last = 0;
    let frame = 0;
    let visible = false;
    let ready = false;
    let slowTotal = 0;
    let slowCount = 0;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const draw = () => {
      if (sizeStale) {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        const ratio =
          Math.min(
            window.devicePixelRatio || 1,
            Math.sqrt(MAX_PIXELS / Math.max(1, width * height)),
          ) * scale;
        canvas.width = Math.max(1, Math.floor(width * ratio));
        canvas.height = Math.max(1, Math.floor(height * ratio));
        gl.viewport(0, 0, canvas.width, canvas.height);
        sizeStale = false;
      }
      if (colorsStale) {
        for (const [name, value] of Object.entries(latest.current.colors))
          gl.uniform3f(at(name), ...resolve(value));
        const [r, g, b] = resolve("var(--background)");
        gl.uniform1f(at("uLight"), 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5 ? 1 : 0);
        colorsStale = false;
      }
      for (const [name, value] of Object.entries(latest.current.values))
        gl.uniform1f(at(name), value);
      gl.uniform2f(at("uResolution"), canvas.width, canvas.height);
      gl.uniform1f(at("uTime"), time);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      latest.current.onFrame?.(time);
      if (!ready) {
        ready = true;
        canvas.dataset.ready = "";
      }
    };

    const tick = (now: number) => {
      frame = 0;
      if (!visible || document.hidden) return;
      if (motion.matches) {
        time = latest.current.stillTime;
        draw();
        return;
      }
      frame = requestAnimationFrame(tick);
      const elapsed = last ? now - last : FRAME_MS;
      if (elapsed < FRAME_MS - 1) return;
      last = now;
      // A device that cannot keep up gets half the pixels; light this soft hides it.
      slowTotal += elapsed;
      if (++slowCount === 24) {
        if (slowTotal / slowCount > 45 && scale > 0.5) {
          scale = 0.5;
          sizeStale = true;
        }
        slowTotal = 0;
        slowCount = 0;
      }
      time += (Math.min(elapsed, 100) / 1000) * latest.current.speed;
      draw();
    };

    const wake = () => {
      if (frame || !visible || document.hidden) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const restyle = () => {
      colorsStale = true;
      wake();
    };
    recolor.current = restyle;

    const resizeObserver = new ResizeObserver(() => {
      sizeStale = true;
      wake();
    });
    resizeObserver.observe(canvas);
    const viewObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false;
        if (visible) wake();
      },
      { rootMargin: "160px 0px" },
    );
    viewObserver.observe(canvas);
    // A theme switch is a class or attribute on the root, or the system scheme.
    const themeObserver = new MutationObserver(restyle);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-mode", "data-theme"],
    });
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", restyle);
    motion.addEventListener("change", wake);
    document.addEventListener("visibilitychange", wake);

    return () => {
      cancelAnimationFrame(frame);
      recolor.current = () => {};
      resizeObserver.disconnect();
      viewObserver.disconnect();
      themeObserver.disconnect();
      scheme.removeEventListener("change", restyle);
      motion.removeEventListener("change", wake);
      document.removeEventListener("visibilitychange", wake);
      gl.deleteBuffer(buffer);
      dispose();
      delete canvas.dataset.ready;
      // A canvas that stays mounted (Strict Mode runs effects twice) gets the same
      // context back from getContext, so only a canvas that is gone may lose it.
      if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [ref]);
}
