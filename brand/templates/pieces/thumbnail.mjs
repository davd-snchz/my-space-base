// Talk / video thumbnail. Bigger title: it is read at small sizes.
import { card } from '../lib/card.mjs';
export default {
  id: 'thumbnail', width: 1280, height: 720,
  render: (d, art) => card({ w: 1280, h: 720, markSize: 40, pad: 80, titleSize: 104 }, d, art),
};
