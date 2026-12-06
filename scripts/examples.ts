// Generates examples/*.svg from fixture data, without network access.
import { mkdirSync, writeFileSync } from 'node:fs';
import { readConfig } from '../src/config';
import { buildWall } from '../src/wall';
import { sample } from '../tests/fixtures';

const palette = ['#e76f51', '#2a9d8f', '#e9c46a', '#8e7dbe', '#457b9d', '#f4a261'];
let k = 0;
const fakeAvatar = async (url: string) => {
  const color = palette[k++ % palette.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="${color}"/><circle cx="40" cy="32" r="14" fill="#fff" fill-opacity="0.85"/><rect x="16" y="52" width="48" height="30" rx="15" fill="#fff" fill-opacity="0.85"/></svg>`;
  void url;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
};

mkdirSync('examples', { recursive: true });
const combos: Array<[string, string]> = [];
for (const template of ['list', 'cards', 'bubbles', 'compact']) for (const theme of ['light', 'dark']) combos.push([template, theme]);
for (const theme of ['default', 'dracula', 'nord', 'github']) combos.push(['list', theme]);

for (const [template, theme] of combos) {
  k = 0;
  const cfg = readConfig((n) => ({ template, theme, max: '5' } as Record<string, string>)[n] ?? '');
  const { svg } = await buildWall(sample, 'verdux0', cfg, { avatar: fakeAvatar });
  const file = `examples/${template}-${theme}.svg`;
  writeFileSync(file, svg);
  console.log(file);
}
const empty = await buildWall([], 'verdux0', readConfig(() => ''), { avatar: fakeAvatar });
writeFileSync('examples/empty.svg', empty.svg);
console.log('examples/empty.svg');
