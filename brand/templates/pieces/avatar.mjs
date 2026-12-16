// Profile picture. Eclipse centred, everything inside the round crop.
// mode "night": colours inverted (white line art on black), only by swapping token variables.
import { layer } from '../lib/ui.mjs';
export default {
  id: 'avatar', width: 1024, height: 1024,
  render: (d, art) => {
    const night = d.mode === 'night';
    const s = 1024, a = Math.round(s * (d.scale ?? 0.9));
    return `
<div class="piece ${night ? 'night' : 'day'}" style="width:${s}px;height:${s}px${night ? ';--color-ink:var(--role-text-on-cold);--color-paper:var(--role-bg-cold)' : ''}">
  ${layer('art', art.heroEclipse(560), `left:${(s - a) / 2}px;top:${(s - a) / 2}px;width:${a}px;height:${a}px`)}
</div>`;
  },
};
