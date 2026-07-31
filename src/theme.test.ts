// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { applyTheme, currentTheme, toggleTheme } from './theme';

const store: Record<string, string> = {};

if (typeof window !== 'undefined' && !window.localStorage) {
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem: (k: string) => store[k] || null,
      setItem: (k: string, v: string) => {
        store[k] = String(v);
      },
      removeItem: (k: string) => {
        delete store[k];
      },
      clear: () => {
        for (const k of Object.keys(store)) delete store[k];
      },
    },
  });
}

describe('theme', () => {
  beforeEach(() => {
    document.documentElement.className = '';
    try {
      window.localStorage?.clear();
    } catch {
      /* ignore */
    }
  });

  afterEach(() => {
    document.documentElement.className = '';
    try {
      window.localStorage?.clear();
    } catch {
      /* ignore */
    }
  });

  it('currentTheme identifies dark and light classes', () => {
    expect(currentTheme()).toBe('light');
    document.documentElement.classList.add('dark');
    expect(currentTheme()).toBe('dark');
  });

  it('applyTheme updates document element class', () => {
    applyTheme('dark');
    expect(currentTheme()).toBe('dark');
    applyTheme('light');
    expect(currentTheme()).toBe('light');
  });

  it('toggleTheme toggles theme state', () => {
    expect(toggleTheme()).toBe('dark');
    expect(currentTheme()).toBe('dark');
    expect(toggleTheme()).toBe('light');
    expect(currentTheme()).toBe('light');
  });
});
