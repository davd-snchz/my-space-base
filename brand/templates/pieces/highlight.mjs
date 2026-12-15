// Instagram highlight cover. Only the centre circle shows; one icon per topic.
import { layer } from '../lib/ui.mjs';
export default {
  id: 'highlight', width: 1080, height: 1920,
  render: (d, art) => {
    const icons = {
      rays: () => art.rays(120, 48, 0.28, 4),
      stipple: () => art.stipple(120, 520, 9, 'var(--color-ink)', 0.35),
      hatching: () => art.hatching(120, 6),
      grid: () => art.grid(120, 20),
      eclipse: () => art.heroEclipse(560),
    };
    const ring = 820, icon = d.icon === 'eclipse' ? 640 : 440;
    return `
<div class="piece day" style="width:1080px;height:1920px">
  <div class="layer" style="left:${(1080 - ring) / 2}px;top:${(1920 - ring) / 2}px;width:${ring}px;height:${ring}px;border-radius:50%;border:3px solid var(--color-ink)"></div>
  ${layer('art', icons[d.icon](), `left:${(1080 - icon) / 2}px;top:${(1920 - icon) / 2}px;width:${icon}px;height:${icon}px`)}
</div>`;
  },
};
