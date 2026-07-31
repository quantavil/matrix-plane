import './style.css';
import { Camera } from './engine/camera';
import { attachInput } from './engine/input';
import { DARK, LIGHT } from './engine/palette';
import { draw } from './engine/renderer';
import type { Mode, PointerPos } from './engine/types';
import { Hud } from './hud';
import { currentTheme, toggleTheme } from './theme';
import { initPWA, promptInstallApp } from './pwa';

initPWA();

const canvas = document.getElementById('plane') as HTMLCanvasElement;
const modeIcon = document.getElementById('mode-icon');

const get2dContext = (): CanvasRenderingContext2D => {
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('Canvas 2D context unavailable');
  return context;
};

const ctx = get2dContext();
const camera = new Camera();
const hud = new Hud();

let cssW = 0;
let cssH = 0;
let hover: PointerPos | null = null;
let mode: Mode = 'mult';

function setMode(next: Mode): void {
  mode = next;
  if (modeIcon) {
    modeIcon.textContent = mode === 'add' ? '+' : '×';
  }
}

function toggleOperationMode(): void {
  setMode(mode === 'mult' ? 'add' : 'mult');
}

function resize(): void {
  const w = Math.max(1, Math.floor(window.innerWidth));
  const h = Math.max(1, Math.floor(window.innerHeight));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.min(4096, Math.round(w * dpr));
  const targetH = Math.min(4096, Math.round(h * dpr));

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  cssW = w;
  cssH = h;
  camera.setViewport(cssW, cssH);
}

window.addEventListener('resize', resize);
resize();

attachInput(canvas, camera, {
  onHover: (cell) => {
    hover = cell;
  },
  onDragState: (d) => canvas.classList.toggle('dragging', d),
  onToggleTheme: () => toggleTheme(),
  onToggleMode: () => toggleOperationMode(),
  onReset: () => camera.reset(),
});

document.getElementById('toolbar')?.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest('button');
  if (!btn) return;
  switch (btn.dataset.action) {
    case 'mode':
      toggleOperationMode();
      break;
    case 'zoom-in':
      camera.zoomAt(cssW / 2, cssH / 2, 1.35);
      break;
    case 'zoom-out':
      camera.zoomAt(cssW / 2, cssH / 2, 1 / 1.35);
      break;
    case 'reset':
      camera.reset();
      break;
    case 'theme':
      toggleTheme();
      break;
    case 'install':
      promptInstallApp();
      break;
  }
});

let last = performance.now();

function frame(now: number): void {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;

  try {
    camera.update(dt);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    draw({
      ctx,
      width: cssW,
      height: cssH,
      camera,
      palette: currentTheme() === 'dark' ? DARK : LIGHT,
      hover,
      mode,
      time: now / 1000,
    });

    hud.update(hover, camera.view.scale, mode);
  } catch (err) {
    console.error('Render frame error:', err);
  }

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
