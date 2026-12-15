// Open Graph / link preview image for the web.
import { card } from '../lib/card.mjs';
export default {
  id: 'og', width: 1200, height: 630,
  render: (d, art) => card({ w: 1200, h: 630, markSize: 48, pad: 72, titleSize: 84 }, d, art),
};
