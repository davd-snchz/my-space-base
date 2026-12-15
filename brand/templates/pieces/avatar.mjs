// Profile picture. Eclipse centred, everything inside the round crop.
import { layer } from '../lib/ui.mjs';
export default {
  id: 'avatar', width: 1024, height: 1024,
  render: (d, art) => {
    const s = 1024, a = Math.round(s * (d.scale ?? 0.9));
    return `
<div class="piece day" style="width:${s}px;height:${s}px">
  ${layer('art', art.heroEclipse(560), `left:${(s - a) / 2}px;top:${(s - a) / 2}px;width:${a}px;height:${a}px`)}
</div>`;
  },
};
