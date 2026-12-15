// X header. The avatar covers the bottom-left; mobile trims top and bottom, so copy stays centred.
import { banner } from '../lib/banner.mjs';
export default {
  id: 'banner-x', width: 1500, height: 500,
  render: (d, art) => banner({ w: 1500, h: 500, avatarZone: 470, titleSize: 72, art: 620, artX: 1500 - 580 }, d, art),
};
