// Desktop wallpaper, 4K. Dark, no text. Concepts in lib/wallpaper.mjs.
import { wallpaper } from '../lib/wallpaper.mjs';
export default { id: 'wallpaper-desktop', width: 3840, height: 2160, render: (d) => wallpaper(d, 3840, 2160) };
