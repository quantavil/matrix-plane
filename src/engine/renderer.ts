import type { Camera } from './camera';
import type { Palette } from './palette';
import type { Mode, PointerPos } from './types';
import { calcResult, fmt, niceStep, round6, snap } from './utils';

const MONO = '"JetBrains Mono", ui-monospace, monospace';

export interface Scene {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  camera: Camera;
  palette: Palette;
  hover: PointerPos | null;
  mode: Mode;
  time: number;
}

export function draw(scene: Scene): void {
  const { ctx, width: w, height: h, camera, palette: p } = scene;
  if (w <= 0 || h <= 0) return;

  const { scale } = camera.view;
  const step = niceStep(scale);

  ctx.clearRect(0, 0, w, h);
  paintBackdrop(ctx, w, h, p);

  const tl = camera.screenToWorld(0, 0);
  const br = camera.screenToWorld(w, h);

  const ix0 = Math.floor(round6((tl.x - step) / step));
  const ix1 = Math.ceil(round6((br.x + step) / step));
  const iy0 = Math.floor(round6((br.y - step) / step));
  const iy1 = Math.ceil(round6((tl.y + step) / step));

  drawTiles(ctx, scene, step, ix0, ix1, iy0, iy1);
  drawHover(ctx, scene, step);
  drawGridLines(ctx, scene, step, ix0, ix1, iy0, iy1);
  drawAxes(ctx, scene);
  drawCellText(ctx, scene, step, ix0, ix1, iy0, iy1);
  drawLabels(ctx, scene, step, ix0, ix1, iy0, iy1);
}

function paintBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, p: Palette): void {
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, w, h);
  const radius = Math.min(w, h) * 0.3;
  const outer = Math.hypot(w, h) * 0.62;
  if (radius > 0 && outer > radius) {
    const g = ctx.createRadialGradient(w / 2, h / 2, radius, w / 2, h / 2, outer);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, p.vignette);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
}

/**
 * Adaptive sign-tinted and checkerboard tile fills that scale smoothly
 * with grid step at any zoom level. Axis cells (x=0, y=0) are kept clear.
 */
function drawTiles(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  step: number,
  ix0: number,
  ix1: number,
  iy0: number,
  iy1: number,
): void {
  const { camera, palette: p, mode } = scene;
  const s = step * camera.view.scale;

  const pos = new Path2D();
  const neg = new Path2D();
  const check = new Path2D();

  for (let ix = ix0; ix <= ix1; ix++) {
    const x = round6(ix * step);
    const sx = camera.worldToScreenX(x);
    for (let iy = iy0; iy <= iy1; iy++) {
      const y = round6(iy * step);
      const sy = camera.worldToScreenY(y + step);
      if (ix !== 0 && iy !== 0) {
        const val = calcResult(x, y, mode);
        if (Math.abs(val) > 1e-9) {
          (val > 0 ? pos : neg).rect(sx, sy, s, s);
        }
      }
      if (((ix + iy) & 1) === 0) {
        check.rect(sx, sy, s, s);
      }
    }
  }

  ctx.fillStyle = p.tintPos;
  ctx.fill(pos);
  ctx.fillStyle = p.tintNeg;
  ctx.fill(neg);
  ctx.fillStyle = p.checker;
  ctx.fill(check);
}

function drawGridLines(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  step: number,
  ix0: number,
  ix1: number,
  iy0: number,
  iy1: number,
): void {
  const { camera, palette: p } = scene;

  const minorPath = new Path2D();
  const majorPath = new Path2D();

  for (let ix = ix0; ix <= ix1; ix++) {
    if (ix === 0) continue;
    const x = round6(ix * step);
    const sx = Math.round(camera.worldToScreenX(x)) + 0.5;
    const isMajor = Math.abs(ix) % 5 === 0;
    const targetPath = isMajor ? majorPath : minorPath;
    targetPath.moveTo(sx, 0);
    targetPath.lineTo(sx, scene.height);
  }

  for (let iy = iy0; iy <= iy1; iy++) {
    if (iy === 0) continue;
    const y = round6(iy * step);
    const sy = Math.round(camera.worldToScreenY(y)) + 0.5;
    const isMajor = Math.abs(iy) % 5 === 0;
    const targetPath = isMajor ? majorPath : minorPath;
    targetPath.moveTo(0, sy);
    targetPath.lineTo(scene.width, sy);
  }

  ctx.lineWidth = 1;
  ctx.strokeStyle = p.gridMinor;
  ctx.stroke(minorPath);
  ctx.strokeStyle = p.gridMajor;
  ctx.stroke(majorPath);
}

function drawAxes(ctx: CanvasRenderingContext2D, scene: Scene): void {
  const { camera, palette: p, width: w, height: h } = scene;
  const ox = camera.worldToScreenX(0);
  const oy = camera.worldToScreenY(0);

  ctx.strokeStyle = p.axis;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (ox >= -2 && ox <= w + 2) {
    ctx.moveTo(Math.round(ox), 0);
    ctx.lineTo(Math.round(ox), h);
  }
  if (oy >= -2 && oy <= h + 2) {
    ctx.moveTo(0, Math.round(oy));
    ctx.lineTo(w, Math.round(oy));
  }
  ctx.stroke();

  if (ox >= -20 && ox <= w + 20 && oy >= -20 && oy <= h + 20) {
    ctx.fillStyle = p.axis;
    ctx.beginPath();
    ctx.arc(ox, oy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function chip(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  p: Palette,
  active: boolean,
): void {
  const w = ctx.measureText(text).width + 14;
  const h = 19;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 6);
  ctx.fillStyle = active ? p.accent : p.label;
  ctx.fill();
  if (!active) {
    ctx.strokeStyle = p.labelBorder;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = active ? p.accentText : p.labelText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 0.5);
}

/**
 * Axis tick labels aligned 1:1 with adaptive matrix step size.
 * X-axis labels are positioned ABOVE the X-axis line.
 * Y-axis labels are positioned on the RIGHT side of the Y-axis line.
 */
function drawLabels(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  step: number,
  ix0: number,
  ix1: number,
  iy0: number,
  iy1: number,
): void {
  const { camera, palette: p, width: w, height: h, hover } = scene;
  const ox = camera.worldToScreenX(0);
  const oy = camera.worldToScreenY(0);

  ctx.font = `600 11px ${MONO}`;

  const axisXVisible = oy >= 0 && oy <= h;
  const axisYVisible = ox >= 0 && ox <= w;

  const hoverX = hover ? snap(hover.x, step) : null;
  const hoverY = hover ? snap(hover.y, step) : null;

  if (axisXVisible) {
    const labelY = oy - 14;
    for (let ix = ix0; ix <= ix1; ix++) {
      if (ix === 0) continue;
      const x = round6(ix * step);
      const sx = camera.worldToScreenX(x);
      if (sx < 16 || sx > w - 16) continue;
      const active = hoverX !== null && Math.abs(hoverX - x) < step * 0.5;
      if (active) {
        chip(ctx, fmt(x), sx, labelY, p, true);
      } else {
        ctx.fillStyle = p.labelText;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fmt(x), sx, labelY);
      }
    }
  }

  if (axisYVisible) {
    const labelX = ox + 16;
    for (let iy = iy0; iy <= iy1; iy++) {
      if (iy === 0) continue;
      const y = round6(iy * step);
      const sy = camera.worldToScreenY(y);
      if (sy < 14 || sy > h - 14) continue;
      const active = hoverY !== null && Math.abs(hoverY - y) < step * 0.5;
      if (active) {
        chip(ctx, fmt(y), labelX, sy, p, true);
      } else {
        ctx.fillStyle = p.labelText;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fmt(y), labelX, sy);
      }
    }
  }

  if (axisXVisible && axisYVisible && ox >= 15 && ox <= w - 15 && oy >= 15 && oy <= h - 15) {
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = p.labelText;
    ctx.fillText('0', ox - 7, oy - 13);
  }
}

/**
 * Adaptive cell text rendering: displays result numbers centered
 * inside each non-axis step-sized cell. Axis cells (x=0 or y=0) are kept blank.
 */
function drawCellText(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  step: number,
  ix0: number,
  ix1: number,
  iy0: number,
  iy1: number,
): void {
  const { camera, palette: p, mode } = scene;
  const s = step * camera.view.scale;

  if (s < 16) return;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const fontPx = Math.min(22, Math.max(9, s * 0.25));
  ctx.font = `700 ${fontPx}px ${MONO}`;
  ctx.fillStyle = p.cellText;
  const maxW = Math.max(6, s - 4);

  for (let ix = ix0; ix <= ix1; ix++) {
    if (ix === 0) continue;
    const x = round6(ix * step);
    const cx = camera.worldToScreenX(x + step / 2);
    for (let iy = iy0; iy <= iy1; iy++) {
      if (iy === 0) continue;
      const y = round6(iy * step);
      const cy = camera.worldToScreenY(y + step / 2);
      const val = calcResult(x, y, mode);
      ctx.fillText(fmt(val), cx, cy, maxW);
    }
  }
}

function drawHover(ctx: CanvasRenderingContext2D, scene: Scene, step: number): void {
  const { camera, palette: p, hover, width: w, height: h } = scene;
  if (!hover) return;

  const hx = snap(hover.x, step);
  const hy = snap(hover.y, step);

  const s = step * camera.view.scale;
  const sx = camera.worldToScreenX(hx);
  const sy = camera.worldToScreenY(hy + step);

  ctx.fillStyle = p.accentBand;
  ctx.fillRect(sx, 0, s, h);
  ctx.fillRect(0, sy, w, s);

  const pulse = 10 + Math.sin(scene.time * 5) * 4;
  ctx.save();
  ctx.shadowColor = p.accent;
  ctx.shadowBlur = pulse;
  ctx.fillStyle = p.accentSoft;
  ctx.beginPath();
  ctx.roundRect(sx + 1.5, sy + 1.5, s - 3, s - 3, Math.min(8, s * 0.12));
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(sx + 1.5, sy + 1.5, s - 3, s - 3, Math.min(8, s * 0.12));
  ctx.stroke();
}
