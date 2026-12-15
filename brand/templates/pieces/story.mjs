// Instagram story, night surface. Nothing in the top and bottom 250 px.
// Red only as a thin rim around the moon.
import { md, layer } from '../lib/ui.mjs';
export default {
  id: 'story', width: 1080, height: 1920,
  render: (d, art) => {
    const moon = 760;
    return `
<div class="piece night" style="width:1080px;height:1920px">
  <div class="layer" style="left:0;right:0;top:330px;text-align:center"><span class="mono muted" style="font-size:24px">${md(d.kicker)}</span></div>
  <div class="layer" style="left:120px;right:120px;top:400px;text-align:center">
    <h1 class="display" style="font-size:76px">${md(d.title)}</h1>
  </div>
  ${layer('art', art.stipple(340, 4200, d.seed ?? 5, 'var(--color-paper)', 0), `left:${(1080 - moon) / 2}px;top:720px;width:${moon}px;height:${moon}px;border-radius:50%;box-shadow:0 0 0 2px var(--color-eclipse)`)}
  ${d.body ? `<div class="layer" style="left:140px;right:140px;top:1540px;text-align:center"><p class="muted" style="font-size:34px;line-height:1.4">${md(d.body)}</p></div>` : ''}
</div>`;
  },
};
