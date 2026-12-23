import { ease } from "../../lib/motion";

/**
 * A numeric cubic-bezier: the graph interpolates its own nodes frame by frame,
 * so it needs the curve as a function rather than a CSS transition.
 */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  return (input: number) => {
    if (input <= 0) return 0;
    if (input >= 1) return 1;

    let t = input;
    for (let index = 0; index < 6; index += 1) {
      const error = ((ax * t + bx) * t + cx) * t - input;
      const derivative = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(error) < 1e-5 || Math.abs(derivative) < 1e-6) break;
      t -= error / derivative;
    }

    return ((ay * t + by) * t + cy) * t;
  };
}

/** House curves, as numbers: the same `ease` tokens the CSS transitions use. */
export const easeOut = cubicBezier(...ease.standard);
export const easeEnter = cubicBezier(...ease.entrance);

/** 0–1 clamped. The graph's own clock, not a range. */
export const clamp = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

export const smoothstep = (edge0: number, edge1: number, value: number) => {
  const progress = clamp((value - edge0) / (edge1 - edge0));
  return progress * progress * (3 - 2 * progress);
};

export const easeInOutCubic = (value: number) =>
  value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;

export const smootherstep = (value: number) =>
  value * value * value * (value * (6 * value - 15) + 10);

export const round2 = (value: number) => Math.round(100 * value) / 100;

export const pluralize = (value: number, word: string, plural = `${word}s`) =>
  `${value} ${value === 1 ? word : plural}`;

export const initialsFor = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

/**
 * A deterministic hash for a rebased commit: a pure function of the original
 * hash and a salt, so the same commit rewrites to the same hash on every render
 * and across reloads.
 */
export function variantHash(hash: string, salt: number) {
  const alphabet = "0123456789abcdef";
  let result = "";
  for (let index = 0; index < hash.length; index += 1) {
    const digit = alphabet.indexOf(hash.charAt(hash.length - 1 - index).toLowerCase());
    result += alphabet.charAt(((digit < 0 ? index : digit) * 7 + salt + 5 * index) & 15);
  }
  return result;
}
