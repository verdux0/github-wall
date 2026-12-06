import { measure, wrap } from '../text';
import type { RenderOptions, WallComment } from '../types';
import { PAD, avatar, emptyState, frame, header, lines } from './common';
import { escapeXml, fitLine } from '../text';
import { formatDate, t } from '../i18n';

export function renderBubbles(comments: WallComment[], o: RenderOptions): string {
  const defs: string[] = [];
  const head = header(o, comments.length);
  const parts = [head.svg];
  if (comments.length === 0) {
    const e = emptyState(o, head.y);
    return frame(o, e.height, parts.join('') + e.svg, '');
  }
  const av = o.hideAvatars ? 0 : 32;
  const maxBubble = Math.min(o.width * 0.72, o.width - PAD * 2 - av - 10);
  const pad = 12;
  let y = head.y + 4;
  comments.forEach((c, i) => {
    const left = i % 2 === 0;
    const textW = maxBubble - pad * 2;
    const body = wrap(c.title ? `${c.title}: ${c.message}` : c.message, textW, 13, 4);
    const widest = Math.max(...body.map((l) => measure(l, 13)), 60);
    const bw = Math.min(maxBubble, widest + pad * 2 + 4);
    const bh = body.length * 18 + pad * 2 - 4;
    const meta = fitLine(
      `@${c.author}${c.org ? ` · ${t(o.lang).onBehalf} ${c.org}` : ''} · ${formatDate(c.createdAt, o.lang)}`,
      maxBubble,
      12,
    );
    const avX = left ? PAD : o.width - PAD - av;
    const bx = left ? PAD + (av ? av + 10 : 0) : o.width - PAD - (av ? av + 10 : 0) - bw;
    const metaX = left ? bx + 2 : bx + bw - 2;
    parts.push(`<text class="org" x="${metaX}" y="${y + 12}" text-anchor="${left ? 'start' : 'end'}">${escapeXml(meta)}</text>`);
    const by = y + 20;
    parts.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="14" fill="${o.theme.accent}" fill-opacity="0.14" stroke="${o.theme.accent}" stroke-opacity="0.35"/>`);
    parts.push(lines('body', bx + pad, by + pad + 10, body, 18));
    if (av) parts.push(avatar(c, i, avX, by + bh - av, av, o.theme, defs));
    y = by + bh + 14;
  });
  return frame(o, y - 14 + PAD, parts.join('\n'), defs.join(''));
}
