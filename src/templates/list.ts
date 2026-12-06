import { wrap, fitLine } from '../text';
import type { RenderOptions, WallComment } from '../types';
import { PAD, avatar, emptyState, frame, header, lines, signature } from './common';

export function renderList(comments: WallComment[], o: RenderOptions): string {
  const defs: string[] = [];
  const head = header(o, comments.length);
  let y = head.y;
  const parts = [head.svg];
  if (comments.length === 0) {
    const e = emptyState(o, y);
    return frame(o, e.height, parts.join('') + e.svg, '');
  }
  const av = o.hideAvatars ? 0 : 40;
  const textX = PAD + (av ? av + 14 : 0);
  const right = o.width - PAD;
  comments.forEach((c, i) => {
    const top = y + (i === 0 ? 4 : 14);
    if (i > 0) parts.push(`<line x1="${PAD}" x2="${right}" y1="${top - 7}" y2="${top - 7}" stroke="${o.theme.border}"/>`);
    if (av) parts.push(avatar(c, i, PAD, top + 2, av, o.theme, defs));
    let ty = top + 15;
    parts.push(signature(c, o, textX, ty, right));
    if (c.title) {
      ty += 20;
      parts.push(lines('headline', textX, ty, [fitLine(c.title, (right - textX) / 1.08, 14)], 18));
    }
    const body = wrap(c.message, right - textX, 13, 3);
    if (body.length) {
      ty += 19;
      parts.push(lines('body', textX, ty, body, 18));
      ty += (body.length - 1) * 18;
    }
    y = Math.max(ty + 8, top + av + 6);
  });
  return frame(o, y + PAD - 6, parts.join('\n'), defs.join(''));
}
