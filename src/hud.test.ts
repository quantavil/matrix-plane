// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { Hud } from './hud';

describe('Hud', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <span id="ro-coords"></span>
      <span id="ro-product"></span>
      <span id="ro-zoom"></span>
    `;
  });

  it('updates HUD DOM elements correctly', () => {
    const hud = new Hud();
    hud.update({ x: 3, y: 4 }, 54, 'mult');

    const coords = document.getElementById('ro-coords');
    const product = document.getElementById('ro-product');
    const zoom = document.getElementById('ro-zoom');

    expect(coords?.textContent).toContain('x 3');
    expect(coords?.textContent).toContain('y 4');
    expect(product?.textContent).toBe('3 × 4 = 12');
    expect(zoom?.textContent).toBe('100%');
  });

  it('handles null hover state gracefully', () => {
    const hud = new Hud();
    hud.update(null, 54, 'add');

    const product = document.getElementById('ro-product');
    expect(product?.textContent).toContain('+');
  });
});
