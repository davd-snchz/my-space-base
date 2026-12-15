// GitHub repository social preview. One PNG per entry in copy.json > social-preview.
import { card } from '../lib/card.mjs';
export default {
  id: 'social-preview', width: 1280, height: 640,
  render: (d, art) => card({ w: 1280, h: 640, markSize: 48, pad: 80, titleSize: 88 }, d, art),
};
