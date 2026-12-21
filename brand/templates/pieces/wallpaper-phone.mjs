// Phone wallpaper (iPhone Pro Max size; crops well on others). Dark, no text.
// Subject sits below the lock-screen clock.
import { wallpaper } from '../lib/wallpaper.mjs';
export default { id: 'wallpaper-phone', width: 1290, height: 2796, render: (d) => wallpaper(d, 1290, 2796) };
