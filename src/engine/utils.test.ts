import { describe, expect, it } from 'vitest';
import { calcResult, DEFAULT_TARGET_PX, expr, fmt, niceStep, snap } from './utils';

describe('utils', () => {
  it('fmt formats numbers cleanly', () => {
    expect(fmt(0)).toBe('0');
    expect(fmt(0.0000000001)).toBe('0');
    expect(fmt(3.1415926535)).toBe('3.141593');
    expect(fmt(-5.5)).toBe('\u22125.5');
  });

  it('calcResult calculates multiplication and addition accurately', () => {
    expect(calcResult(3, 4, 'mult')).toBe(12);
    expect(calcResult(3, 4, 'add')).toBe(7);
  });

  it('expr creates clean math string representations', () => {
    expect(expr(2, 3, 'mult')).toBe('2 × 3 = 6');
    expect(expr(2, 3, 'add')).toBe('2 + 3 = 5');
  });

  it('snap aligns numbers to step sizes', () => {
    expect(snap(4.2, 1)).toBe(4);
    expect(snap(7.8, 5)).toBe(5);
  });

  it('niceStep calculates logarithmic grid step sizes', () => {
    expect(niceStep(54)).toBe(1);
    expect(niceStep(540)).toBe(0.1);
    expect(niceStep(DEFAULT_TARGET_PX)).toBe(1);
    expect(niceStep(0)).toBe(1);
  });
});
