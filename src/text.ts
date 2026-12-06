/** Escape text so it can be placed inside SVG/XML. */
export function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Remove control characters (except newline and tab) that are invalid in XML. */
export function stripControl(input: string): string {
  // eslint-disable-next-line no-control-regex
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F￾￿]/g, '');
}

/** Turn light Markdown/HTML into plain text, collapsing whitespace. */
export function toPlainText(input: string): string {
  return stripControl(input)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(^|\s)[*_]([^*_\s][^*_]*)[*_](?=\s|$)/g, '$1$2')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Truncate to a maximum number of characters (code points), adding an ellipsis. */
export function truncate(input: string, max: number): string {
  const chars = Array.from(input);
  if (chars.length <= max) return input;
  return chars.slice(0, Math.max(0, max - 1)).join('').trimEnd() + '…';
}

/** Rough width of one character in em, for a system sans-serif font. */
function charWidth(ch: string): number {
  const cp = ch.codePointAt(0) ?? 0;
  if (cp > 0x2e80) return 1.0; // CJK, emoji and other wide glyphs
  if ('iljI.,;:!|\'`'.includes(ch)) return 0.3;
  if ('fjrt()[]{} '.includes(ch)) return 0.36;
  if ('mwMW@%'.includes(ch)) return 0.86;
  if (ch >= 'A' && ch <= 'Z') return 0.66;
  return 0.56;
}

/** Estimated rendered width in px of a string at a given font size. */
export function measure(input: string, fontSize: number): number {
  let em = 0;
  for (const ch of Array.from(input)) em += charWidth(ch);
  return em * fontSize;
}

/** Cut a single line so it fits maxWidth, adding an ellipsis when cut. */
export function fitLine(input: string, maxWidth: number, fontSize: number): string {
  if (measure(input, fontSize) <= maxWidth) return input;
  const chars = Array.from(input);
  while (chars.length > 0 && measure(chars.join('') + '…', fontSize) > maxWidth) chars.pop();
  return chars.join('').trimEnd() + '…';
}

/** Word-wrap text into at most maxLines lines that fit maxWidth. */
export function wrap(input: string, maxWidth: number, fontSize: number, maxLines: number): string[] {
  const words = input.split(' ').filter(Boolean);
  const lines: string[] = [];
  let current = '';
  let i = 0;
  for (; i < words.length; i++) {
    const word = words[i]!;
    const candidate = current ? `${current} ${word}` : word;
    if (measure(candidate, fontSize) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) {
      lines.push(current);
      if (lines.length === maxLines) break;
      current = '';
    }
    // A single word longer than the line: cut it.
    if (measure(word, fontSize) > maxWidth) {
      lines.push(fitLine(word, maxWidth, fontSize));
      if (lines.length === maxLines) {
        i++;
        break;
      }
    } else {
      current = word;
    }
  }
  if (lines.length < maxLines && current) {
    lines.push(current);
    current = '';
    i = words.length;
  }
  const leftover = i < words.length || current !== '';
  if (leftover && lines.length > 0) {
    const last = lines.length - 1;
    lines[last] = fitLine(lines[last]! + ' …', maxWidth, fontSize);
    if (!lines[last]!.endsWith('…')) lines[last] = lines[last]! + '…';
  }
  return lines;
}
