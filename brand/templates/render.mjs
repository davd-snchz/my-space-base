#!/usr/bin/env node
// Render every template in pieces/ to PNG at its exact pixel size.
//
//   npm run render                       all pieces, all entries in copy.json
//   npm run render -- post og            only these pieces
//   npm run render -- --scale 2          retina copies (file names end in @2x)
//
// Colours, type and textures come from brand/tokens.json (Style Dictionary);
// the illustration language comes from web/src/lib/art.ts, the same code the
// /brand page uses. Output: brand/templates/out/ (git-ignored).
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { ROOT, base } from './lib/ui.mjs';
import { buildTokensCss, textures } from './lib/tokens.mjs';
import { fontFaces } from './lib/fonts.mjs';

const here = import.meta.dirname;
const args = process.argv.slice(2);
const scaleAt = args.indexOf('--scale');
const scale = scaleAt >= 0 ? Number(args[scaleAt + 1]) : 1;
const only = args.filter((a, i) => !a.startsWith('--') && !(scaleAt >= 0 && i === scaleAt + 1));

const art = await import(path.join(ROOT, 'web/src/lib/art.ts'));
const copy = JSON.parse(fs.readFileSync(path.join(here, 'copy.json'), 'utf8'));
const cache = path.join(here, '.cache');
const out = path.join(here, 'out');
fs.mkdirSync(out, { recursive: true });

const tokensCss = await buildTokensCss(ROOT, cache);
const tex = textures(ROOT);
const head = `<meta charset="utf-8"><style>${fontFaces()}\n${tokensCss}\n:root{--grain:url("${art.grainURI}")}\n${base(tex)}</style>`;

const pieces = [];
for (const f of fs.readdirSync(path.join(here, 'pieces')).sort()) {
  const p = (await import(path.join(here, 'pieces', f))).default;
  if (!only.length || only.includes(p.id)) pieces.push(p);
}
if (!pieces.length) throw new Error(`No pieces match: ${only.join(', ')}`);

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ deviceScaleFactor: scale });
let n = 0;
for (const p of pieces) {
  for (const entry of copy[p.id] ?? [{ name: 'default' }]) {
    await page.setViewportSize({ width: p.width, height: p.height });
    await page.setContent(`<!doctype html><html><head>${head}</head><body>${p.render(entry, art)}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const name = `${p.id}${entry.name === 'default' ? '' : '-' + entry.name}${scale !== 1 ? `@${scale}x` : ''}.png`;
    await page.locator('.piece').screenshot({ path: path.join(out, name) });
    console.log(`✓ ${name}  ${p.width}×${p.height}`);
    n++;
  }
}
await browser.close();
console.log(`${n} images in ${path.relative(process.cwd(), out) || '.'}`);
