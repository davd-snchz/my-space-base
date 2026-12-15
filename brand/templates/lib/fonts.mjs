// Fonts embedded as data URIs so the render works offline and identically everywhere.
// Family names match font.family in brand/tokens.json.
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const file = (pkg, name) => require.resolve(`${pkg}/files/${name}`);
const uri = (p) => `data:font/woff2;base64,${fs.readFileSync(p).toString('base64')}`;

export function fontFaces() {
  const faces = [
    ['Geist', file('@fontsource-variable/geist', 'geist-latin-wght-normal.woff2'), '100 900', 'normal'],
    ['Geist Mono', file('@fontsource-variable/geist-mono', 'geist-mono-latin-wght-normal.woff2'), '100 900', 'normal'],
    ['Instrument Serif', file('@fontsource/instrument-serif', 'instrument-serif-latin-400-italic.woff2'), '400', 'italic'],
    ['Instrument Serif', file('@fontsource/instrument-serif', 'instrument-serif-latin-400-normal.woff2'), '400', 'normal'],
  ];
  return faces
    .map(([family, p, weight, style, range]) =>
      `@font-face{font-family:"${family}";src:url(${uri(p)}) format("woff2");font-weight:${weight};font-style:${style};font-display:block;${range ? `unicode-range:${range};` : ''}}`)
    .join('\n');
}
