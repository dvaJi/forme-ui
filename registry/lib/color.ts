/**
 * Colour conversion for the picker.
 *
 * HSVA is the working space, not RGB: hue is one number the hue rail can own,
 * and saturation/brightness map straight onto the two axes of the area. Converting
 * back is exact, so a value round-trips to the same hex except for rounding in the
 * last digit — which is why the hex input displays the formatted value rather than
 * the user's keystrokes.
 *
 * Alpha is separate on purpose. A picker with `alpha={false}` still has an `a` of
 * 1 everywhere, so the components above never branch on it.
 */

export interface Hsva {
  /** Degrees, 0–360. */
  h: number;
  /** Percent, 0–100. */
  s: number;
  /** Percent, 0–100. */
  v: number;
  /** 0–1. */
  a: number;
}

export interface Rgba {
  /** 0–255. */
  r: number;
  /** 0–255. */
  g: number;
  /** 0–255. */
  b: number;
  /** 0–1. */
  a: number;
}

export const BLACK: Rgba = { r: 0, g: 0, b: 0, a: 1 };

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

const round = (value: number) => Math.round(value);
const toByte = (value: number) => clamp(round(value), 0, 255);

/** `f` becomes `ff`, for the short hex form. */
const expand = (digit: string) => Number.parseInt(digit + digit, 16);
/** Two hex digits at a byte offset of the eight-digit form. */
const pairAtIndex = (hex: string, at: number) => Number.parseInt(hex.slice(at, at + 2), 16);
/** One byte as two lowercase digits. */
const toPair = (value: number) => toByte(value).toString(16).padStart(2, "0");

/**
 * Accepts `#rgb`, `#rgba`, `#rrggbb` and `#rrggbbaa`, with or without the `#`.
 *
 * Returns null for anything else rather than guessing, so a half-typed field can
 * ask "is this a colour yet?" without a separate validation path.
 */
export function parseHex(input: string): Rgba | null {
  const hex = input.trim().replace(/^#/, "");
  if (!/^[0-9a-f]+$/i.test(hex)) return null;

  if (hex.length === 3 || hex.length === 4) {
    return {
      r: expand(hex[0]!),
      g: expand(hex[1]!),
      b: expand(hex[2]!),
      a: hex.length === 4 ? expand(hex[3]!) / 255 : 1,
    };
  }

  if (hex.length === 6 || hex.length === 8) {
    return {
      r: pairAtIndex(hex, 0),
      g: pairAtIndex(hex, 2),
      b: pairAtIndex(hex, 4),
      a: hex.length === 8 ? pairAtIndex(hex, 6) / 255 : 1,
    };
  }

  return null;
}

/** Lowercase, always 7 characters when opaque and 9 when not. */
export function formatHex(rgba: Rgba): string {
  const base = `#${toPair(rgba.r)}${toPair(rgba.g)}${toPair(rgba.b)}`;
  return rgba.a >= 1 ? base : `${base}${toPair(rgba.a * 255)}`;
}

export function hsvaToRgba(hsva: Hsva): Rgba {
  const h = ((hsva.h % 360) + 360) % 360;
  const s = clamp(hsva.s, 0, 100) / 100;
  const v = clamp(hsva.v, 0, 100) / 100;

  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };

  return {
    r: toByte(channel(5) * 255),
    g: toByte(channel(3) * 255),
    b: toByte(channel(1) * 255),
    a: clamp(hsva.a, 0, 1),
  };
}

/**
 * RGB to HSVA, carrying the previous hue when the colour has none of its own.
 *
 * Black, white and every grey have no hue, and the conversion returns 0 for all of
 * them. Without the fallback, dragging brightness to zero would silently reset the
 * hue rail to red and the colour would not come back the way it left.
 */
export function rgbaToHsva(rgba: Rgba, previous?: Hsva): Hsva {
  const r = clamp(rgba.r, 0, 255) / 255;
  const g = clamp(rgba.g, 0, 255) / 255;
  const b = clamp(rgba.b, 0, 255) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  } else if (previous) {
    h = previous.h;
  }

  return {
    h,
    s: max === 0 ? 0 : (delta / max) * 100,
    v: max * 100,
    a: clamp(rgba.a, 0, 1),
  };
}

/** HSL is only ever read out for the channel fields; HSVA stays the source. */
export function hsvToHsl(hsva: Hsva): { h: number; s: number; l: number } {
  const s = hsva.s / 100;
  const v = hsva.v / 100;
  const l = v * (1 - s / 2);
  const denominator = Math.min(l, 1 - l);
  return {
    h: hsva.h,
    s: denominator === 0 ? 0 : ((v - l) / denominator) * 100,
    l: l * 100,
  };
}

export function hslToHsv(h: number, s: number, l: number, alpha: number): Hsva {
  const saturation = clamp(s, 0, 100) / 100;
  const lightness = clamp(l, 0, 100) / 100;
  const v = lightness + saturation * Math.min(lightness, 1 - lightness);

  return {
    h: clamp(h, 0, 360),
    // A black or white result has no saturation left to recover, so it reads 0
    // rather than dividing by a value of zero.
    s: v === 0 ? 0 : clamp(2 * (1 - lightness / v) * 100, 0, 100),
    v: v * 100,
    a: clamp(alpha, 0, 1),
  };
}
