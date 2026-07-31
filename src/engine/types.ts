export type Mode = 'mult' | 'add';

export interface Cell {
  x: number;
  y: number;
}

export interface PointerPos {
  x: number;
  y: number;
}

export interface Viewport {
  w: number;
  h: number;
}
