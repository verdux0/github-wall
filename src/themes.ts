import type { Theme } from './types';

export const themes: Record<string, Theme> = {
  default: { bg: '#fffefe', text: '#434d58', muted: '#7a828c', accent: '#2f80ed', border: '#e4e2e2' },
  light: { bg: '#ffffff', text: '#1f2328', muted: '#656d76', accent: '#0969da', border: '#d0d7de' },
  dark: { bg: '#0d1117', text: '#e6edf3', muted: '#8d96a0', accent: '#58a6ff', border: '#30363d' },
  dracula: { bg: '#282a36', text: '#f8f8f2', muted: '#a4a9c9', accent: '#ff79c6', border: '#44475a' },
  nord: { bg: '#2e3440', text: '#eceff4', muted: '#a8b1c2', accent: '#88c0d0', border: '#4c566a' },
  github: { bg: '#f6f8fa', text: '#1f2328', muted: '#59636e', accent: '#1a7f37', border: '#d1d9e0' },
};

export const themeNames = Object.keys(themes);

/** Resolve a theme by name and apply per-color overrides (hex without #). */
export function resolveTheme(name: string, overrides: Partial<Record<keyof Theme, string>> = {}): Theme {
  const base = themes[name] ?? themes.default!;
  const out: Theme = { ...base };
  for (const key of Object.keys(overrides) as (keyof Theme)[]) {
    const value = overrides[key];
    if (value) out[key] = `#${value}`;
  }
  return out;
}
