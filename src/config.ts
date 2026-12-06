import { themeNames } from './themes';
import { templateNames } from './render';
import type { Lang, SortMode, TemplateName } from './types';

export interface Config {
  max: number;
  theme: string;
  template: TemplateName;
  colors: { bg?: string; text?: string; accent?: string; border?: string };
  width: number;
  hideBorder: boolean;
  hideAvatars: boolean;
  hideTitle: boolean;
  title: string | null;
  lang: Lang;
  sort: SortMode;
  output: string;
  commit: boolean;
  commitMessage: string;
  labelWall: string;
  labelShow: string;
  labelPin: string;
  maxChars: number;
}

export type InputReader = (name: string) => string;

const HEX = /^([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

function int(raw: string, def: number, min: number, max: number): number {
  const n = Number.parseInt(raw, 10);
  if (Number.isNaN(n)) return def;
  return Math.min(max, Math.max(min, n));
}

function bool(raw: string, def: boolean): boolean {
  if (!raw) return def;
  return /^(true|yes|1|on)$/i.test(raw.trim());
}

function color(raw: string, warn: (m: string) => void, name: string): string | undefined {
  const v = raw.trim().replace(/^#/, '');
  if (!v) return undefined;
  if (!HEX.test(v)) {
    warn(`Ignoring ${name}="${raw}": expected a hex color without #`);
    return undefined;
  }
  return v;
}

function oneOf<T extends string>(raw: string, allowed: readonly T[], def: T, warn: (m: string) => void, name: string): T {
  const v = raw.trim().toLowerCase();
  if (!v) return def;
  if ((allowed as readonly string[]).includes(v)) return v as T;
  warn(`Unknown ${name} "${raw}", using "${def}". Valid: ${allowed.join(', ')}`);
  return def;
}

export function readConfig(get: InputReader, warn: (m: string) => void = () => {}): Config {
  const output = get('output').trim() || 'muro.svg';
  if (output.includes('..') || output.startsWith('/')) throw new Error(`output must be a path inside the repository: "${output}"`);
  return {
    max: int(get('max'), 5, 1, 10),
    theme: oneOf(get('theme'), themeNames, 'default', warn, 'theme'),
    template: oneOf(get('template'), templateNames, 'list', warn, 'template'),
    colors: {
      bg: color(get('bg_color'), warn, 'bg_color'),
      text: color(get('text_color'), warn, 'text_color'),
      accent: color(get('accent'), warn, 'accent'),
      border: color(get('border_color'), warn, 'border_color'),
    },
    width: int(get('width'), 495, 300, 800),
    hideBorder: bool(get('hide_border'), false),
    hideAvatars: bool(get('hide_avatars'), false),
    hideTitle: bool(get('hide_title'), false),
    title: get('title').trim() || null,
    lang: oneOf(get('lang'), ['es', 'en'] as const, 'es', warn, 'lang'),
    sort: oneOf(get('sort'), ['recent', 'top'] as const, 'recent', warn, 'sort'),
    output,
    commit: bool(get('commit'), true),
    commitMessage: get('commit_message').trim() || `chore(muro): actualizar ${output}`,
    labelWall: get('label_wall').trim() || 'muro',
    labelShow: get('label_show').trim() || 'aprobado',
    labelPin: get('label_pin').trim() || 'destacado',
    maxChars: int(get('max_chars'), 280, 40, 1000),
  };
}
