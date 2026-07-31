import { describe, expect, it } from 'vitest';
import { BASE_SCALE, Camera, clampScale, MAX_SCALE, MIN_SCALE } from './camera';

describe('Camera', () => {
  it('clampScale enforces scale bounds', () => {
    expect(clampScale(0)).toBe(BASE_SCALE);
    expect(clampScale(-10)).toBe(BASE_SCALE);
    expect(clampScale(NaN)).toBe(BASE_SCALE);
    expect(clampScale(0.0001)).toBe(MIN_SCALE);
    expect(clampScale(5000)).toBe(MAX_SCALE);
    expect(clampScale(100)).toBe(100);
  });

  it('camera coordinate transformations work correctly', () => {
    const cam = new Camera();
    cam.setViewport(1000, 800);
    cam.view = { x: 10, y: 20, scale: 50 };

    const screenX = cam.worldToScreenX(10);
    const screenY = cam.worldToScreenY(20);
    expect(screenX).toBe(500); // 1000 / 2
    expect(screenY).toBe(400); // 800 / 2

    const worldPt = cam.screenToWorld(500, 400);
    expect(worldPt.x).toBeCloseTo(10);
    expect(worldPt.y).toBeCloseTo(20);
  });

  it('update snaps target coordinates precisely in world units without visual jumps', () => {
    const cam = new Camera();
    cam.setViewport(1920, 1080);
    cam.view = { x: 0, y: 0, scale: 3200 };
    cam.target = { x: 0.0001, y: 0.0001, scale: 3200 };

    cam.update(0.1);
    expect(cam.view.x).toBe(0.0001);
    expect(cam.view.y).toBe(0.0001);
  });

  it('panBy, nudge, zoomAt, and reset operate accurately', () => {
    const cam = new Camera();
    cam.setViewport(1000, 1000);
    cam.reset();

    const initialX = cam.view.x;
    const initialY = cam.view.y;
    expect(initialX).toBe(0);
    expect(initialY).toBe(0);

    cam.panBy(100, 50);
    expect(cam.target.x).toBeLessThan(initialX);
    expect(cam.target.y).toBeGreaterThan(initialY);

    cam.nudge(50, 50);
    cam.zoomAt(500, 500, 1.5);
    expect(cam.target.scale).toBe(BASE_SCALE * 1.5);

    cam.reset();
    expect(cam.target.scale).toBe(BASE_SCALE);
    expect(cam.target.x).toBe(0);
    expect(cam.target.y).toBe(0);
  });
});
