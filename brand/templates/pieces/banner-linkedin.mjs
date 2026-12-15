// LinkedIn banner. The left 568 px sit behind the avatar on desktop.
import { banner } from '../lib/banner.mjs';
export default {
  id: 'banner-linkedin', width: 1584, height: 396,
  render: (d, art) => banner({ w: 1584, h: 396, avatarZone: 600, titleSize: 64, art: 520, artX: 1584 - 500 }, d, art),
};
