import type { Mode } from './types';

const MINUS = '\u2212';

/** Rounds number to 6 decimal places to avoid floating point precision artifacts. */
export function round6(n: number): number {
  return Math.round(n * 1e6) / 1e6;
}

/** Formats numbers cleanly without float rounding noise. */
export function fmt(n: number): string {
  if (Math.abs(n) < 1e-9) return '0';
  const rounded = round6(n);
  const str = String(rounded);
  return n < 0 ? MINUS + str.slice(1) : str;
}

export function calcResult(x: number, y: number, mode: Mode = 'mult'): number {
  return mode === 'add' ? x + y : x * y;
}

export function expr(x: number, y: number, mode: Mode = 'mult'): string {
  const op = mode === 'add' ? '+' : '×';
  const res = calcResult(x, y, mode);
  return `${fmt(x)} ${op} ${fmt(y)} = ${fmt(res)}`;
}

/** Snap a coordinate to a given step size. */
export function snap(val: number, step: number): number {
  return Math.floor(round6(val / step)) * step;
}

export const DEFAULT_TARGET_PX = 36;

/**
 * Calculates adaptive step size for grid/cells/axes.
 * Target px is screen space per step (default 36px).
 */
export function niceStep(scale: number, targetPx: number = DEFAULT_TARGET_PX): number {
  if (!Number.isFinite(scale) || scale <= 0) return 1;
  const raw = targetPx / scale;
  if (!Number.isFinite(raw) || raw <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(raw));
  for (const m of [1, 2, 5, 10]) {
    if (m * pow >= raw - 1e-9) return round6(m * pow);
  }
  return round6(10 * pow);
}
