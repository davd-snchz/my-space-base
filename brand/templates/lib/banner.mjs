// Wide profile header: avatar zone on the left stays empty, copy in the middle,
// hero eclipse cropped on the right third (it carries the one red element).
import { md, layer } from './ui.mjs';

export function banner({ w, h, avatarZone, titleSize, art: artSize, artX }, d, art) {
  return `
<div class="piece day" style="width:${w}px;height:${h}px">
  <div class="grid" style="mask-image:linear-gradient(90deg,transparent ${avatarZone / w * 100}%,#000 85%);-webkit-mask-image:linear-gradient(90deg,transparent ${avatarZone / w * 100}%,#000 85%)"></div>
  ${layer('tone', art.screentone(520, 300, 'tr', 12, 4), `right:0;top:0;width:520px;height:300px`)}
  ${layer('inkfx', art.ink(artSize, artSize, 11, false), `left:${artX - artSize * 0.1}px;top:${(h - artSize) / 2}px;width:${artSize}px;height:${artSize}px`)}
  ${layer('art', art.heroEclipse(560), `left:${artX}px;top:${(h - artSize) / 2}px;width:${artSize}px;height:${artSize}px`)}
  <div class="layer copy" style="left:${avatarZone}px;top:50%;translate:0 -50%">
    <h1 class="display" style="font-size:${d.size ?? titleSize}px">${md(d.title)}</h1>
    <p class="mono muted" style="font-size:${Math.round(Math.max(d.size ?? titleSize, 64) * 0.24)}px;margin-top:${Math.round((d.size ?? titleSize) * 0.5)}px">${md(d.kicker)}</p>
  </div>
</div>`;
}
