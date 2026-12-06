import { describe, expect, it } from 'vitest';
import { escapeXml, fitLine, measure, stripControl, toPlainText, truncate, wrap } from '../src/text';

describe('text helpers', () => {
  it('escapes XML special characters', () => {
    expect(escapeXml(`<a href="x">&'`)).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&apos;');
  });
  it('removes control characters but keeps newlines', () => {
    expect(stripControl('a\u0000b\u0007c\nd')).toBe('abc\nd');
  });
  it('turns markdown and html into plain text', () => {
    expect(toPlainText('**Hola** [mundo](https://x.y) <b>tag</b>\n\n- item `code`')).toBe('Hola mundo tag item code');
  });
  it('truncates by code points with an ellipsis', () => {
    expect(truncate('🚀🚀🚀🚀', 3)).toBe('🚀🚀…');
    expect(truncate('corto', 10)).toBe('corto');
  });
  it('fits a line within a width', () => {
    const out = fitLine('a'.repeat(200), 100, 13);
    expect(out.endsWith('…')).toBe(true);
    expect(measure(out, 13)).toBeLessThanOrEqual(100);
  });
  it('wraps into at most N lines and marks the cut', () => {
    const lines = wrap('palabra '.repeat(80).trim(), 200, 13, 3);
    expect(lines).toHaveLength(3);
    expect(lines[2]!.endsWith('…')).toBe(true);
    for (const l of lines) expect(measure(l, 13)).toBeLessThanOrEqual(200);
  });
  it('keeps short text on one line without ellipsis', () => {
    expect(wrap('hola mundo', 200, 13, 3)).toEqual(['hola mundo']);
  });
  it('cuts a single very long word', () => {
    const lines = wrap('x'.repeat(300), 100, 13, 2);
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) expect(measure(l, 13)).toBeLessThanOrEqual(100);
  });
});
