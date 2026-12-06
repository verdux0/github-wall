import { escapeXml, fitLine } from '../text';
import { formatDate, t } from '../i18n';
import type { RenderOptions, Theme, WallComment } from '../types';

export const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
export const PAD = 24;

export function style(theme: Theme): string {
  return `<style>
    text { font-family: ${FONT}; }
    .title { font-size: 18px; font-weight: 700; fill: ${theme.accent}; }
    .count { font-size: 12px; fill: ${theme.muted}; }
    .name { font-size: 14px; font-weight: 600; fill: ${theme.accent}; }
    .org { font-size: 12px; fill: ${theme.muted}; }
    .date { font-size: 12px; fill: ${theme.muted}; }
    .headline { font-size: 14px; font-weight: 600; fill: ${theme.text}; }
    .body { font-size: 13px; fill: ${theme.text}; }
    .empty { font-size: 14px; fill: ${theme.muted}; }
    .initial { font-size: 15px; font-weight: 700; fill: ${theme.bg}; }
  </style>`;
}

/** Outer frame: background, border and the shared <style>. */
export function frame(o: RenderOptions, height: number, inner: string, defs: string): string {
  const { theme, width } = o;
  const label = escapeXml(o.title);
  const border = o.hideBorder ? 'none' : theme.border;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">`,
    `<title>${label}</title>`,
    style(theme),
    defs ? `<defs>${defs}</defs>` : '',
    `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}" stroke="${border}"/>`,
    inner,
    '</svg>',
  ].join('\n');
}

/** Title row. Returns the markup and the y where content may start. */
export function header(o: RenderOptions, total: number): { svg: string; y: number } {
  if (o.hideTitle) return { svg: '', y: PAD };
  const title = escapeXml(fitLine(o.title, o.width - PAD * 2 - 110, 18));
  const count = escapeXml(t(o.lang).count(total));
  return {
    svg: `<text class="title" x="${PAD}" y="${PAD + 18}">${title}</text>` +
      `<text class="count" x="${o.width - PAD}" y="${PAD + 18}" text-anchor="end">${count}</text>`,
    y: PAD + 18 + 20,
  };
}

/** A round avatar at (x, y) with the given size. Adds its clipPath to defs. */
export function avatar(c: WallComment, idx: number, x: number, y: number, size: number, theme: Theme, defs: string[]): string {
  const r = size / 2;
  if (c.avatar) {
    const id = `av${idx}`;
    defs.push(`<clipPath id="${id}"><circle cx="${x + r}" cy="${y + r}" r="${r}"/></clipPath>`);
    return `<image href="${c.avatar}" x="${x}" y="${y}" width="${size}" height="${size}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>` +
      `<circle cx="${x + r}" cy="${y + r}" r="${r - 0.5}" fill="none" stroke="${theme.border}"/>`;
  }
  const initial = escapeXml((Array.from(c.author)[0] ?? '?').toUpperCase());
  return `<circle cx="${x + r}" cy="${y + r}" r="${r}" fill="${theme.accent}"/>` +
    `<text class="initial" x="${x + r}" y="${y + r + 5}" text-anchor="middle">${initial}</text>`;
}

/** "@author · en nombre de Org" fitted to maxWidth, plus the date at the right edge. */
export function signature(c: WallComment, o: RenderOptions, x: number, y: number, right: number): string {
  const date = formatDate(c.createdAt, o.lang);
  const dateW = date.length * 6.6 + 8;
  const room = right - x - dateW;
  const name = fitLine(`@${c.author}`, room, 14);
  const nameW = Math.min(room, name.length * 8.4);
  let org = '';
  if (c.org && room - nameW > 60) {
    org = fitLine(` · ${t(o.lang).onBehalf} ${c.org}`, room - nameW - 4, 12);
  }
  return `<text x="${x}" y="${y}"><tspan class="name">${escapeXml(name)}</tspan>${org ? `<tspan class="org">${escapeXml(org)}</tspan>` : ''}</text>` +
    `<text class="date" x="${right}" y="${y}" text-anchor="end">${escapeXml(date)}</text>`;
}

/** Multiple lines of text as one <text> with <tspan>s. */
export function lines(cls: string, x: number, y: number, rows: string[], lineHeight: number): string {
  if (rows.length === 0) return '';
  const spans = rows
    .map((row, i) => `<tspan x="${x}" ${i === 0 ? `y="${y}"` : `dy="${lineHeight}"`}>${escapeXml(row)}</tspan>`)
    .join('');
  return `<text class="${cls}">${spans}</text>`;
}

export function emptyState(o: RenderOptions, y: number): { svg: string; height: number } {
  const text = escapeXml(t(o.lang).empty);
  return {
    svg: `<text class="empty" x="${o.width / 2}" y="${y + 28}" text-anchor="middle">${text}</text>`,
    height: y + 28 + 30,
  };
}
