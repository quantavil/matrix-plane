export interface Palette {
  bg: string;
  vignette: string;
  gridMinor: string;
  gridMajor: string;
  axis: string;
  label: string;
  labelText: string;
  labelBorder: string;
  cellText: string;
  tintPos: string;
  tintNeg: string;
  checker: string;
  accent: string;
  accentSoft: string;
  accentBand: string;
  accentText: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
}

export const COLOR_BG_LIGHT = '#eef2f6';
export const COLOR_BG_DARK = '#0b111c';

/** Engineering graph paper: blue-grey ink on cool white. */
export const LIGHT: Palette = {
  bg: COLOR_BG_LIGHT,
  vignette: 'rgba(148, 163, 184, 0.16)',
  gridMinor: 'rgba(71, 85, 105, 0.13)',
  gridMajor: 'rgba(71, 85, 105, 0.26)',
  axis: '#334155',
  label: 'rgba(248, 250, 252, 0.92)',
  labelText: '#475569',
  labelBorder: 'rgba(100, 116, 139, 0.35)',
  cellText: '#1e293b',
  tintPos: 'rgba(13, 148, 136, 0.07)',
  tintNeg: 'rgba(225, 29, 72, 0.06)',
  checker: 'rgba(15, 23, 42, 0.028)',
  accent: '#d97706',
  accentSoft: 'rgba(245, 158, 11, 0.18)',
  accentBand: 'rgba(245, 158, 11, 0.07)',
  accentText: '#451a03',
  tooltipBg: 'rgba(255, 255, 255, 0.96)',
  tooltipBorder: 'rgba(217, 119, 6, 0.55)',
  tooltipText: '#78350f',
};

/** Blueprint board: chalk lines on deep slate, semantic teal/rose quadrants. */
export const DARK: Palette = {
  bg: COLOR_BG_DARK,
  vignette: 'rgba(2, 6, 23, 0.55)',
  gridMinor: 'rgba(148, 163, 184, 0.10)',
  gridMajor: 'rgba(148, 163, 184, 0.20)',
  axis: '#94a3b8',
  label: 'rgba(15, 23, 42, 0.88)',
  labelText: '#94a3b8',
  labelBorder: 'rgba(148, 163, 184, 0.25)',
  cellText: '#e2e8f0',
  tintPos: 'rgba(45, 212, 191, 0.07)',
  tintNeg: 'rgba(251, 113, 133, 0.06)',
  checker: 'rgba(226, 232, 240, 0.03)',
  accent: '#fbbf24',
  accentSoft: 'rgba(251, 191, 36, 0.20)',
  accentBand: 'rgba(251, 191, 36, 0.06)',
  accentText: '#451a03',
  tooltipBg: 'rgba(15, 23, 42, 0.94)',
  tooltipBorder: 'rgba(251, 191, 36, 0.5)',
  tooltipText: '#fde68a',
};
