import type { PointerPos, Viewport } from './types';

export const MIN_SCALE = 0.001;
export const MAX_SCALE = 3200;
export const BASE_SCALE = 54;
export const SMOOTHING_RATE = 16;
export const SCALE_SNAP_LOG_THRESHOLD = 0.001;

export interface View {
  x: number;
  y: number;
  scale: number;
}

export function clampScale(s: number): number {
  if (!Number.isFinite(s) || s <= 0) return BASE_SCALE;
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));
}

/**
 * Camera using standard mathematical Cartesian coordinates:
 * +x goes RIGHT, -x goes LEFT.
 * +y goes UP, -y goes DOWN.
 * Centered at origin (0, 0) by default.
 */
export class Camera {
  view: View = { x: 0, y: 0, scale: BASE_SCALE };
  target: View = { x: 0, y: 0, scale: BASE_SCALE };
  viewport: Viewport = { w: 0, h: 0 };

  setViewport(w: number, h: number): void {
    this.viewport = {
      w: Number.isFinite(w) && w > 0 ? w : 0,
      h: Number.isFinite(h) && h > 0 ? h : 0,
    };
  }

  sanitize(): void {
    if (!Number.isFinite(this.view.x)) this.view.x = 0;
    if (!Number.isFinite(this.view.y)) this.view.y = 0;
    this.view.scale = clampScale(this.view.scale);

    if (!Number.isFinite(this.target.x)) this.target.x = 0;
    if (!Number.isFinite(this.target.y)) this.target.y = 0;
    this.target.scale = clampScale(this.target.scale);
  }

  /** Frame-rate independent exponential easing. Scale lerps in log space. */
  update(dt: number): void {
    this.sanitize();
    if (!Number.isFinite(dt) || dt <= 0) return;

    const k = 1 - Math.exp(-dt * SMOOTHING_RATE);
    const v = this.view;
    const t = this.target;

    v.x += (t.x - v.x) * k;
    v.y += (t.y - v.y) * k;

    const logV = Math.log(v.scale);
    const logT = Math.log(t.scale);
    if (Number.isFinite(logV) && Number.isFinite(logT)) {
      const ls = logV + (logT - logV) * k;
      v.scale = Math.exp(ls);
    } else {
      v.scale = t.scale;
    }

    const threshold = 0.5 / v.scale;
    if (Math.abs(t.x - v.x) < threshold) v.x = t.x;
    if (Math.abs(t.y - v.y) < threshold) v.y = t.y;
    if (Math.abs(Math.log(t.scale) - Math.log(v.scale)) < SCALE_SNAP_LOG_THRESHOLD) v.scale = t.scale;

    this.sanitize();
  }

  /** Converts screen pixels (0,0 at top-left) to world math coordinates (+y UP). */
  screenToWorld(sx: number, sy: number): PointerPos {
    const { w, h } = this.viewport;
    const s = this.view.scale;
    return {
      x: (sx - w / 2) / s + this.view.x,
      y: this.view.y - (sy - h / 2) / s,
    };
  }

  /** Converts world X coordinate to screen pixel X. */
  worldToScreenX(wx: number): number {
    return (wx - this.view.x) * this.view.scale + this.viewport.w / 2;
  }

  /** Converts world Y coordinate to screen pixel Y (+y goes UP). */
  worldToScreenY(wy: number): number {
    return this.viewport.h / 2 - (wy - this.view.y) * this.view.scale;
  }

  /** Animated zoom anchored at a screen point (wheel, keys, double-click). */
  zoomAt(sx: number, sy: number, factor: number): void {
    this.sanitize();
    if (!Number.isFinite(factor) || factor <= 0) return;
    const { w, h } = this.viewport;
    const t = this.target;
    const next = clampScale(t.scale * factor);
    if (next === t.scale) return;

    const wx = (sx - w / 2) / t.scale + t.x;
    const wy = t.y - (sy - h / 2) / t.scale;
    t.scale = next;
    t.x = wx - (sx - w / 2) / next;
    t.y = wy + (sy - h / 2) / next;
    this.sanitize();
  }

  /** Instant screen-space pan (drag). */
  panBy(dx: number, dy: number): void {
    this.sanitize();
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
    const s = this.view.scale;
    for (const v of [this.view, this.target]) {
      v.x -= dx / s;
      v.y += dy / s;
    }
    this.sanitize();
  }

  /** Instant pinch: pan by midpoint delta, zoom about the midpoint. */
  pinch(mid: PointerPos, prevMid: PointerPos, ratio: number): void {
    this.sanitize();
    if (!Number.isFinite(ratio) || ratio <= 0) return;
    this.panBy(mid.x - prevMid.x, mid.y - prevMid.y);
    const t = this.target;
    const next = clampScale(t.scale * ratio);
    if (next === t.scale) return;

    const { w, h } = this.viewport;
    const wx = (mid.x - w / 2) / t.scale + t.x;
    const wy = t.y - (mid.y - h / 2) / t.scale;
    t.scale = next;
    this.view.scale = next;
    t.x = wx - (mid.x - w / 2) / next;
    t.y = wy + (mid.y - h / 2) / next;
    this.view.x = t.x;
    this.view.y = t.y;
    this.sanitize();
  }

  /** Animated keyboard pan, in screen pixels. */
  nudge(dxPx: number, dyPx: number): void {
    this.sanitize();
    if (!Number.isFinite(dxPx) || !Number.isFinite(dyPx)) return;
    const s = this.target.scale;
    this.target.x -= dxPx / s;
    this.target.y += dyPx / s;
    this.sanitize();
  }

  reset(): void {
    this.target = { x: 0, y: 0, scale: BASE_SCALE };
    this.view = { x: 0, y: 0, scale: BASE_SCALE };
  }
}
