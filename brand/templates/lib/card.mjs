// Landscape link card: GitHub social preview, OG image, thumbnail.
// Mark top-left, title bottom-left, art on the right, screentone bottom-right, away from the text.
import { mark, md, layer } from './ui.mjs';

export function card({ w, h, markSize, pad, titleSize }, d, art) {
  const artSize = Math.round(h * 0.78);
  const arts = {
    eclipse: () => art.heroEclipse(560),
    // Art is drawn at ~half the output size so strokes land near 1.5 px.
    rays: () => art.rays(240, 72, 0.3, 0),
    stipple: () => art.stipple(260, 2400, d.seed ?? 7),
    hatching: () => art.hatching(260, 9),
    grid: () => art.grid(320, 40),
  };
  const kind = d.art ?? 'rays';
  // One red element per view: the eclipse art carries its own red, otherwise the top rule does.
  const redRule = kind !== 'eclipse';
  return `
<div class="piece day card" style="width:${w}px;height:${h}px">
  ${redRule ? '<div class="rule"></div>' : ''}
  <div class="grid" style="mask-image:linear-gradient(90deg,transparent 30%,#000 75%);-webkit-mask-image:linear-gradient(90deg,transparent 30%,#000 75%)"></div>
  ${layer('tone', art.screentone(Math.round(w * 0.42), Math.round(h * 0.5), 'br', 13, 4), `right:0;bottom:0;width:${Math.round(w * 0.42)}px;height:${Math.round(h * 0.5)}px`)}
  ${layer('inkfx', art.ink(artSize, artSize, 11, false), `right:${pad * 0.4}px;top:${(h - artSize) / 2}px;width:${artSize}px;height:${artSize}px`)}
  ${layer('art', arts[kind](), `right:${kind === 'eclipse' ? pad * 0.2 : pad}px;top:${(h - artSize) / 2}px;width:${artSize}px;height:${artSize}px`)}
  <div class="layer head" style="left:${pad}px;top:${pad}px;display:flex;align-items:center;gap:${Math.round(markSize * 0.45)}px">
    ${mark(markSize)}
    <span class="mono muted" style="white-space:nowrap;font-size:${Math.round(markSize * 0.42)}px">${md(d.kicker)}</span>
  </div>
  <div class="layer body" style="left:${pad}px;bottom:${pad}px;max-width:${w - artSize - pad * 2}px">
    <h1 class="display" style="font-size:${d.size ?? titleSize}px">${md(d.title)}</h1>
    ${d.desc ? `<p class="muted" style="font-size:${Math.round(titleSize * 0.3)}px;line-height:1.35;margin-top:${Math.round(titleSize * 0.3)}px;max-width:26ch">${md(d.desc)}</p>` : ''}
  </div>
</div>`;
}
