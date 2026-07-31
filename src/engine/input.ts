import type { Camera } from './camera';
import type { Cell, PointerPos } from './types';

export interface InputCallbacks {
  onHover(cell: Cell | null): void;
  onDragState(dragging: boolean): void;
  onToggleTheme(): void;
  onToggleMode(): void;
  onReset(): void;
}

const PAN_STEP = 90;

export function attachInput(canvas: HTMLCanvasElement, camera: Camera, cb: InputCallbacks): void {
  const pointers = new Map<number, PointerPos>();
  let dragging = false;

  const toLocal = (e: PointerEvent | WheelEvent | MouseEvent): PointerPos => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const hoverAt = (pos: PointerPos): void => {
    if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y)) return;
    const wpt = camera.screenToWorld(pos.x, pos.y);
    if (!Number.isFinite(wpt.x) || !Number.isFinite(wpt.y)) return;
    cb.onHover({ x: wpt.x, y: wpt.y });
  };

  const setDrag = (v: boolean): void => {
    if (dragging === v) return;
    dragging = v;
    cb.onDragState(v);
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    const pos = toLocal(e);
    pointers.set(e.pointerId, pos);
    if (pointers.size === 1) {
      setDrag(true);
      hoverAt(pos);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const pos = toLocal(e);
    const prev = pointers.get(e.pointerId);

    if (pointers.size === 2 && prev) {
      let other: PointerPos | undefined;
      for (const [id, pt] of pointers) {
        if (id !== e.pointerId) {
          other = pt;
          break;
        }
      }
      if (other) {
        const prevMid = { x: (prev.x + other.x) / 2, y: (prev.y + other.y) / 2 };
        const prevDist = Math.hypot(prev.x - other.x, prev.y - other.y);
        pointers.set(e.pointerId, pos);
        const mid = { x: (pos.x + other.x) / 2, y: (pos.y + other.y) / 2 };
        const dist = Math.hypot(pos.x - other.x, pos.y - other.y);
        if (prevDist > 0 && dist > 0) {
          camera.pinch(mid, prevMid, dist / prevDist);
        }
        return;
      }
    }

    if (prev && pointers.size === 1 && dragging) {
      camera.panBy(pos.x - prev.x, pos.y - prev.y);
      pointers.set(e.pointerId, pos);
      hoverAt(pos);
      return;
    }

    if (pointers.size === 0) {
      hoverAt(pos);
    }
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  const endPointer = (e: PointerEvent): void => {
    const pos = toLocal(e);
    pointers.delete(e.pointerId);
    if (pointers.size === 0) {
      setDrag(false);
      hoverAt(pos);
    }
  };

  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  canvas.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse' && pointers.size === 0) {
      cb.onHover(null);
    }
  });

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const pos = toLocal(e);
      if (!Number.isFinite(e.deltaY)) return;
      const rawDelta = e.deltaMode === 1 ? e.deltaY * 20 : e.deltaMode === 2 ? e.deltaY * 300 : e.deltaY;
      const clampedDelta = Math.max(-500, Math.min(500, rawDelta));
      const factor = Math.exp(-clampedDelta * (e.ctrlKey ? 0.008 : 0.0016));
      camera.zoomAt(pos.x, pos.y, factor);
    },
    { passive: false },
  );

  canvas.addEventListener('dblclick', (e) => {
    const pos = toLocal(e);
    camera.zoomAt(pos.x, pos.y, e.shiftKey ? 1 / 1.8 : 1.8);
  });

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const activeTag = (document.activeElement?.tagName || '').toLowerCase();
    if (['input', 'textarea', 'select'].includes(activeTag)) return;

    const { w, h } = camera.viewport;

    switch (e.key) {
      case 'ArrowLeft':
        camera.nudge(PAN_STEP, 0);
        e.preventDefault();
        break;
      case 'ArrowRight':
        camera.nudge(-PAN_STEP, 0);
        e.preventDefault();
        break;
      case 'ArrowUp':
        camera.nudge(0, PAN_STEP);
        e.preventDefault();
        break;
      case 'ArrowDown':
        camera.nudge(0, -PAN_STEP);
        e.preventDefault();
        break;
      case '+':
      case '=':
        camera.zoomAt(w / 2, h / 2, 1.3);
        break;
      case '-':
      case '_':
        camera.zoomAt(w / 2, h / 2, 1 / 1.3);
        break;
      case 'h':
      case 'H':
      case '0':
        cb.onReset();
        break;
      case 'm':
      case 'M':
        cb.onToggleMode();
        break;
      case 't':
      case 'T':
        cb.onToggleTheme();
        break;
    }
  });
}
