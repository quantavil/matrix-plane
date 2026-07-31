export type Theme = 'light' | 'dark';

const KEY = 'mmx-theme';
const root = document.documentElement;

export function currentTheme(): Theme {
  return root.classList.contains('dark') ? 'dark' : 'light';
}

export function applyTheme(theme: Theme, persist = false): void {
  root.classList.toggle('dark', theme === 'dark');
  if (persist) {
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      /* private mode */
    }
  }
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'dark' ? '#0b111c' : '#eef2f6';
}

export function toggleTheme(): Theme {
  const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next, true);
  return next;
}

// Follow the OS preference until the user makes an explicit choice.
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  try {
    if (!localStorage.getItem(KEY)) applyTheme(e.matches ? 'dark' : 'light', false);
  } catch {
    applyTheme(e.matches ? 'dark' : 'light', false);
  }
});
