#!/usr/bin/env node
// Images for the GitHub profile README (layout "Portada"), each in a day and a
// night version that the README swaps with the visitor's theme.
//
//   cd web && npm run profiles          writes web/profiles-out/readme.json from /content
//   cd brand/templates && npm run readme  -> web/profiles-out/assets/readme/*.png (@2x),
//                                          and versions the image links in README.md
//
// Words come from /content (through readme.json), the art of each project card
// from copy.json > social-preview (same art as its repo preview). Colours only
// through token variables: night swaps the variables, never adds colours.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { chromium } from 'playwright';
import { ROOT, base, mark, md, layer } from './lib/ui.mjs';
import { buildTokensCss, textures } from './lib/tokens.mjs';
import { fontFaces } from './lib/fonts.mjs';

const here = import.meta.dirname;
const profilesOut = path.join(ROOT, 'web/profiles-out');
const dataFile = path.join(profilesOut, 'readme.json');
if (!fs.existsSync(dataFile)) throw new Error('No readme.json: run `npm run profiles` in web/ first.');
const d = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
const out = path.join(profilesOut, 'assets/readme');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const art = await import(path.join(ROOT, 'web/src/lib/art.ts'));
const copy = JSON.parse(fs.readFileSync(path.join(here, 'copy.json'), 'utf8'));
const artOf = Object.fromEntries((copy['social-preview'] ?? []).map((e) => [e.name, e.art]));

const tokensCss = await buildTokensCss(ROOT, path.join(here, '.cache'));
const tex = textures(ROOT);
// Night: the line art draws in paper on ink. The eclipse disk stays dark (its rim
// and rays carry it). Red stays decoration only: no red text on ink.
const night = `
.night{--color-ink:var(--role-text-on-cold);--color-paper:var(--role-bg-cold);--color-line:var(--role-text-muted)}
.night .grid{opacity:.35}
.night [data-disk]{fill:var(--role-bg-cold)}
.night .red{color:var(--role-text-muted-on-cold)}
.bare{background:transparent!important}
.bare::after{display:none}`;
const head = `<meta charset="utf-8"><style>${fontFaces()}\n${tokensCss}\n:root{--grain:url("${art.grainURI}")}\n${base(tex)}${night}</style>`;

const W = 840; // GitHub's profile README column, drawn at 2x.
const arts = {
  eclipse: () => art.heroEclipse(560),
  rays: () => art.rays(120, 48, 0.3, 0),
  stipple: () => art.stipple(120, 600, 7),
  hatching: () => art.hatching(120, 7),
  grid: () => art.grid(120, 20),
};

const pieces = [];
const add = (name, w, h, html, transparent = false) => pieces.push({ name, w, h, html, transparent });

for (const mode of ['day', 'night']) {
  const p = d.profile;
  add(`header-${mode}`, W, 300, `
<div class="piece ${mode}" style="width:${W}px;height:300px">
  <div class="grid" style="mask-image:linear-gradient(90deg,transparent 35%,#000 85%);-webkit-mask-image:linear-gradient(90deg,transparent 35%,#000 85%)"></div>
  ${layer('tone', art.screentone(360, 200, 'br', 10, 3), 'right:0;bottom:0;width:360px;height:200px')}
  ${layer('art', art.heroEclipse(560), 'right:10px;top:10px;width:280px;height:280px')}
  <div class="layer" style="left:40px;top:40px;display:flex;align-items:center;gap:12px">
    ${mark(28, mode === 'night' ? 'dark' : 'light')}<span class="mono muted" style="font-size:12px;white-space:nowrap">${md(p.location)}</span>
  </div>
  <div class="layer" style="left:40px;bottom:40px;max-width:480px">
    <h1 class="display" style="font-size:58px">${md(p.name)}</h1>
    <p style="font-size:22px;margin-top:14px">${md(p.statement)}</p>
    <p class="mono muted" style="font-size:12px;margin-top:14px">${md(p.role)}</p>
  </div>
</div>`);

  // Section labels: transparent, so they sit on GitHub's own background.
  d.sections.forEach((s, i) => add(`label-${s.id}-${mode}`, W, 48, `
<div class="piece ${mode} bare" style="width:${W}px;height:48px;display:flex;align-items:center;gap:14px">
  <span class="mono red" style="font-size:12px">${String(i + 1).padStart(2, '0')}</span>
  <span class="mono" style="font-size:12px">${md(s.title)}</span>
  <span style="flex:1;height:1px;background:var(--color-line)"></span>
</div>`, true));

  // Project cards, two per row. One red element per card: the eclipse art or the top rule.
  for (const c of [...d.now, ...d.before]) {
    const kind = artOf[c.id] ?? 'rays';
    const size = kind === 'eclipse' ? 96 : 72;
    add(`card-${c.id}-${mode}`, 412, 240, `
<div class="piece ${mode}" style="width:412px;height:240px;border:1px solid var(--color-line)">
  ${c.active && kind !== 'eclipse' ? '<div class="rule"></div>' : ''}
  ${layer('art', arts[kind](), `right:${kind === 'eclipse' ? 12 : 20}px;top:${kind === 'eclipse' ? 12 : 20}px;width:${size}px;height:${size}px`)}
  <div class="layer" style="left:24px;top:26px"><span class="mono muted" style="font-size:11px">${md(c.kicker)}</span></div>
  <div class="layer" style="left:24px;right:24px;bottom:22px">
    <h2 class="display" style="font-size:30px">${md(c.title)}</h2>
    <p class="muted" style="font-size:13.5px;line-height:1.4;margin-top:10px;max-width:40ch">${md(c.summary)}</p>
    <p class="mono muted" style="font-size:10px;margin-top:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${md(c.stack.slice(0, 5).join(' · '))}</p>
  </div>
</div>`);
  }

  if (p.availability) add(`footer-${mode}`, W, 120, `
<div class="piece ${mode}" style="width:${W}px;height:120px">
  ${layer('tone', art.screentone(300, 120, 'bl', 10, 3), 'left:0;bottom:0;width:300px;height:120px')}
  <div class="layer" style="right:40px;top:50%;translate:0 -50%;text-align:right;max-width:460px">
    <p class="display" style="font-size:24px;line-height:1.15">${md(p.availability)}</p>
  </div>
</div>`);
}

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ deviceScaleFactor: 2 });
for (const p of pieces) {
  await page.setViewportSize({ width: p.w, height: p.h });
  await page.setContent(`<!doctype html><html><head>${head}</head><body>${p.html}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.piece').screenshot({ path: path.join(out, `${p.name}.png`), omitBackground: p.transparent });
  console.log(`✓ ${p.name}.png  ${p.w}×${p.h} @2x`);
}
await browser.close();
console.log(`${pieces.length} images in ${path.relative(process.cwd(), out)}`);

// GitHub caches README images by URL (camo), so a re-rendered image under the same
// name keeps showing the old one. Each link gets ?v=<hash of the image>: it changes
// only when the image does.
const readmeFile = path.join(profilesOut, 'README.md');
if (fs.existsSync(readmeFile)) {
  const hash = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(out, f))).digest('hex').slice(0, 10);
  const text = fs.readFileSync(readmeFile, 'utf8')
    .replace(/(assets\/readme\/([\w-]+\.png))(\?v=\w+)?/g, (m, url, file) => `${url}?v=${hash(file)}`);
  fs.writeFileSync(readmeFile, text);
  console.log('✓ README.md image links versioned');
}
