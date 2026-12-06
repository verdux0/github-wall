import { XMLValidator } from 'fast-xml-parser';
import { describe, expect, it } from 'vitest';
import { readConfig } from '../src/config';
import { buildWall } from '../src/wall';
import { issue, sample } from './fixtures';

const fakeAvatar = async () => 'data:image/png;base64,iVBORw0KGgo=';
const cfg = (inputs: Record<string, string> = {}) => readConfig((n) => inputs[n] ?? '');

describe('render', () => {
  for (const template of ['list', 'cards', 'bubbles', 'compact']) {
    for (const theme of ['default', 'dark', 'dracula']) {
      it(`${template} × ${theme} is valid XML and stable`, async () => {
        const { svg, count } = await buildWall(sample, 'verdux0', cfg({ template, theme }), { avatar: fakeAvatar });
        expect(count).toBe(5);
        expect(XMLValidator.validate(svg)).toBe(true);
        expect(svg).toMatchSnapshot();
      });
    }
    it(`${template} draws an empty state`, async () => {
      const { svg } = await buildWall([], 'verdux0', cfg({ template }), { avatar: fakeAvatar });
      expect(XMLValidator.validate(svg)).toBe(true);
      expect(svg).toContain('Aún no hay comentarios');
    });
  }

  it('never lets comment text become markup', async () => {
    const { svg } = await buildWall(sample, 'verdux0', cfg(), { avatar: fakeAvatar });
    expect(svg).not.toContain('<script');
    expect(svg).not.toContain('<b>');
    expect(svg).toContain('Ataque &amp; prueba');
  });

  it('respects max with 0, 1, 5 and 12 approved issues', async () => {
    for (const total of [0, 1, 5, 12]) {
      const issues = Array.from({ length: total }, () => issue());
      const { count, svg } = await buildWall(issues, 'verdux0', cfg({ max: '5' }), { avatar: fakeAvatar });
      expect(count).toBe(Math.min(total, 5));
      expect(XMLValidator.validate(svg)).toBe(true);
    }
  });

  it('applies color overrides and hides parts', async () => {
    const { svg } = await buildWall(sample, 'verdux0', cfg({ accent: 'ff0000', hide_border: 'true', hide_title: 'true', hide_avatars: 'true' }), { avatar: fakeAvatar });
    expect(svg).toContain('#ff0000');
    expect(svg).not.toContain('class="title"');
    expect(svg).not.toContain('<image');
    expect(svg).toContain('stroke="none"');
  });

  it('falls back to an initial when the avatar cannot be downloaded', async () => {
    const { svg } = await buildWall(sample.slice(0, 1), 'verdux0', cfg(), { avatar: async () => null });
    expect(svg).toContain('class="initial"');
  });

  it('uses English strings with lang=en', async () => {
    const { svg } = await buildWall([], 'verdux0', cfg({ lang: 'en' }), { avatar: fakeAvatar });
    expect(svg).toContain('verdux0&apos;s wall');
    expect(svg).toContain('No comments yet');
  });
});

describe('config', () => {
  it('clamps numbers and ignores bad values', () => {
    const warnings: string[] = [];
    const c = readConfig((n) => ({ max: '50', width: '10', theme: 'nope', accent: 'zzz' } as Record<string, string>)[n] ?? '', (m) => warnings.push(m));
    expect(c.max).toBe(10);
    expect(c.width).toBe(300);
    expect(c.theme).toBe('default');
    expect(c.colors.accent).toBeUndefined();
    expect(warnings).toHaveLength(2);
  });
  it('rejects outputs outside the repository', () => {
    expect(() => readConfig((n) => (n === 'output' ? '../x.svg' : ''))).toThrow();
  });
});
