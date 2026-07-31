export type Mode = 'mult' | 'add';

export interface PointerPos {
  x: number;
  y: number;
}

export type Cell = PointerPos;

export interface Viewport {
  w: number;
  h: number;
}
