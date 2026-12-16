// Shared building blocks for every template. Colours only through token variables.
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '../../..');

/** Mark SVG from brand/assets, sized in px. */
export function mark(size, variant = 'light') {
  const svg = fs.readFileSync(path.join(ROOT, 'brand/assets', `mark-eclipse-${variant}.svg`), 'utf8');
  return svg.replace(/width="\d+" height="\d+"/, `width="${size}" height="${size}"`);
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Copy markup: *phrase* -> Instrument Serif italic accent. \n -> line break. */
export function md(s = '', accentClass = 'accent') {
  return esc(s).replace(/\*([\s\S]+?)\*/g, `<em class="${accentClass}">$1</em>`).replace(/\n/g, '<br>');
}

/** An SVG string from web/src/lib/art.ts placed absolutely. */
export const layer = (cls, svg, style = '') => `<div class="layer ${cls}" style="${style}">${svg}</div>`;

/** Base CSS shared by every piece. */
export const base = (tex) => `
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:transparent}
.piece{position:relative;overflow:hidden;background:var(--role-bg);color:var(--role-text);font-family:var(--font-family-text);-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
.piece.night{background:var(--role-bg-cold);color:var(--role-text-on-cold)}
.piece.day::after{content:"";position:absolute;inset:0;background-image:var(--grain);background-size:240px;opacity:${tex.grain};mix-blend-mode:multiply;pointer-events:none;z-index:9}
.layer{position:absolute}
.layer>svg{display:block;width:100%;height:100%}
.tone{opacity:${tex.screentone}}
.inkfx{opacity:${tex.ink}}
.grid{position:absolute;inset:0;background-image:linear-gradient(var(--color-line) 1px,transparent 1px),linear-gradient(90deg,var(--color-line) 1px,transparent 1px);background-size:var(--space-grid) var(--space-grid)}
.rule{position:absolute;left:0;right:0;top:0;height:var(--border-top-rule);background:var(--role-accent);z-index:10}
.accent{font-family:var(--font-family-accent);font-style:italic;font-weight:var(--font-weight-regular);letter-spacing:var(--font-tracking-accent)}
.red{color:var(--role-accent)}
.mono{font-family:var(--font-family-mono);letter-spacing:var(--font-tracking-label);text-transform:uppercase}
.muted{color:var(--role-text-muted)}
.night .muted{color:var(--role-text-muted-on-cold)}
.display{font-weight:var(--font-weight-bold);letter-spacing:var(--font-tracking-display);line-height:var(--font-leading-display)}
.display .accent{letter-spacing:var(--font-tracking-accent);font-size:1.08em}
`;
