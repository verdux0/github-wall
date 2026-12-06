import { fitLine, wrap } from '../text';
import type { RenderOptions, WallComment } from '../types';
import { PAD, avatar, emptyState, frame, header, lines, signature } from './common';

const GAP = 12;

export function renderCards(comments: WallComment[], o: RenderOptions): string {
  const defs: string[] = [];
  const head = header(o, comments.length);
  const parts = [head.svg];
  if (comments.length === 0) {
    const e = emptyState(o, head.y);
    return frame(o, e.height, parts.join('') + e.svg, '');
  }
  const cols = o.width >= 420 ? 2 : 1;
  const cardW = (o.width - PAD * 2 - GAP * (cols - 1)) / cols;
  const inner = 14;
  const av = o.hideAvatars ? 0 : 28;
  // Lay out each card's content first to know its height.
  const cards = comments.map((c, i) => {
    const textW = cardW - inner * 2;
    const title = c.title ? fitLine(c.title, textW / 1.08, 14) : '';
    const body = wrap(c.message, textW, 13, 4);
    const h = inner + Math.max(av, 20) + 10 + (title ? 20 : 0) + body.length * 18 + inner - 4;
    return { c, i, title, body, h };
  });
  let y = head.y + 4;
  for (let r = 0; r < cards.length; r += cols) {
    const row = cards.slice(r, r + cols);
    const rowH = Math.max(...row.map((k) => k.h));
    row.forEach((k, col) => {
      const x = PAD + col * (cardW + GAP);
      const right = x + cardW - inner;
      parts.push(`<rect x="${x}" y="${y}" width="${cardW}" height="${rowH}" rx="8" fill="none" stroke="${o.theme.border}"/>`);
      const sigX = av ? x + inner + av + 10 : x + inner;
      if (av) parts.push(avatar(k.c, k.i, x + inner, y + inner, av, o.theme, defs));
      parts.push(signature(k.c, o, sigX, y + inner + Math.max(av, 20) / 2 + 5, right));
      let ty = y + inner + Math.max(av, 20) + 10;
      if (k.title) {
        ty += 14;
        parts.push(lines('headline', x + inner, ty, [k.title], 18));
        ty += 6;
      }
      if (k.body.length) parts.push(lines('body', x + inner, ty + 14, k.body, 18));
    });
    y += rowH + GAP;
  }
  return frame(o, y - GAP + PAD, parts.join('\n'), defs.join(''));
}
