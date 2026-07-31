import { BASE_SCALE } from './engine/camera';
import type { Mode, PointerPos } from './engine/types';
import { expr, fmt, niceStep, snap } from './engine/utils';

export class Hud {
  private coords: HTMLElement;
  private product: HTMLElement;
  private zoom: HTMLElement;
  private last = ['', '', ''];

  constructor() {
    this.coords = document.getElementById('ro-coords') as HTMLElement;
    this.product = document.getElementById('ro-product') as HTMLElement;
    this.zoom = document.getElementById('ro-zoom') as HTMLElement;
  }

  update(hover: PointerPos | null, scale: number, mode: Mode = 'mult'): void {
    const step = niceStep(scale);
    const hx = hover ? snap(hover.x, step) : null;
    const hy = hover ? snap(hover.y, step) : null;

    const op = mode === 'add' ? '+' : '×';
    const c = hx !== null && hy !== null ? `x ${fmt(hx)} · y ${fmt(hy)}` : 'x \u2013 · y \u2013';
    const pr =
      hx !== null && hy !== null
        ? expr(hx, hy, mode)
        : `\u2013 ${op} \u2013 = \u2013`;
    const z = `${Math.round((scale / BASE_SCALE) * 100)}%`;

    if (c !== this.last[0]) {
      this.coords.textContent = c;
      this.last[0] = c;
    }
    if (pr !== this.last[1]) {
      this.product.textContent = pr;
      this.last[1] = pr;
    }
    if (z !== this.last[2]) {
      this.zoom.textContent = z;
      this.last[2] = z;
    }
  }
}
