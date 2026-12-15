// Instagram / LinkedIn post, 4:5. Content stays inside the centred 3:4 crop
// (1012 px wide) that the profile grid shows. One red word, mark bottom-left.
import { mark, md, layer } from '../lib/ui.mjs';
export default {
  id: 'post', width: 1080, height: 1350,
  render: (d, art) => {
    const pad = 112;
    return `
<div class="piece day" style="width:1080px;height:1350px">
  ${layer('tone', art.screentone(560, 560, 'tr', 13, 4), 'right:0;top:0;width:560px;height:560px')}
  ${d.art ? layer('art', art.shards(720, 280, d.seed ?? 3, 6, -1), `left:${pad}px;top:${pad + 40}px;width:720px;height:280px;opacity:.45`) : ''}
  <div class="layer" style="left:${pad}px;top:${pad}px"><span class="mono muted" style="font-size:22px">${md(d.kicker)}</span></div>
  <div class="layer" style="left:${pad}px;right:${pad + 40}px;top:470px">
    <h1 class="display" style="font-size:${d.size ?? 92}px">${md(d.title, 'accent red')}</h1>
    ${d.body ? `<p style="font-size:34px;line-height:1.4;margin-top:56px;max-width:24ch">${md(d.body)}</p>` : ''}
  </div>
  <div class="layer" style="left:${pad}px;bottom:${pad}px">${mark(72)}</div>
  ${d.page ? `<div class="layer mono muted" style="right:${pad}px;bottom:${pad + 22}px;font-size:22px">${md(d.page)}</div>` : ''}
</div>`;
  },
};
