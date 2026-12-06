import { fitLine, escapeXml } from '../text';
import type { RenderOptions, WallComment } from '../types';
import { PAD, avatar, emptyState, frame, header } from './common';

export function renderCompact(comments: WallComment[], o: RenderOptions): string {
  const defs: string[] = [];
  const head = header(o, comments.length);
  const parts = [head.svg];
  if (comments.length === 0) {
    const e = emptyState(o, head.y);
    return frame(o, e.height, parts.join('') + e.svg, '');
  }
  const cell = 76;
  const av = 40;
  const perRow = Math.max(1, Math.floor((o.width - PAD * 2) / cell));
  const rowW = Math.min(perRow, comments.length) * cell;
  const startX = (o.width - rowW) / 2;
  let y = head.y + 6;
  comments.forEach((c, i) => {
    const col = i % perRow;
    const row = Math.floor(i / perRow);
    const cx = startX + col * cell + cell / 2;
    const top = y + row * (av + 30);
    // Compact always shows avatars: it is the whole point of this template.
    parts.push(`<g><title>${escapeXml(`@${c.author}: ${c.title || c.message}`)}</title>`);
    parts.push(avatar(c, i, cx - av / 2, top, av, o.theme, defs));
    parts.push(`<text class="org" x="${cx}" y="${top + av + 16}" text-anchor="middle">${escapeXml(fitLine(`@${c.author}`, cell - 6, 12))}</text></g>`);
  });
  const rows = Math.ceil(comments.length / perRow);
  y += rows * (av + 30) - 8;
  return frame(o, y + PAD - 6, parts.join('\n'), defs.join(''));
}
