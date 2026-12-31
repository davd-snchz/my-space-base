// The list under [data-soak] soaks up the night as you go down it: from the line that opens the
// section to the row under the pointer everything turns black, and stays black. Going back up,
// the black sticks to the rows it leaves, gives a little, and peels off in patches.
// A night copy of the list lies over it and a clip-path shaped like the black uncovers it, so
// words change colour exactly where the edge crosses them. The edge is a row of springs.
// With prefers-reduced-motion the black changes in one step.
const STEP = 8, TICK = 1 / 120, SKIN = 3;

type Wave = { x: number; to: number; dir: number; t: number };
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x: number) => { const i = Math.floor(x), t = x - i, u = t * t * (3 - 2 * t); return hash(i) * (1 - u) + hash(i + 1) * u; };

export function start() { document.querySelectorAll<HTMLElement>('[data-soak]').forEach(mount); }

function mount(root: HTMLElement) {
  const list = root.querySelector<HTMLElement>('ul');
  if (!list?.children.length) return;
  const items = [...list.children] as HTMLElement[];
  const layer = (name: string) => { const e = document.createElement('div'); e.className = name; e.inert = true; e.setAttribute('aria-hidden', 'true'); return e; };
  const skin = layer('soak-skin'), night = layer('soak-night cold');
  const copies = items.map((li) => {
    // Same classes and scoped-style attributes, without links: only the real list is reachable.
    const plain = (el: Element, tag: string) => {
      const e = document.createElement(tag);
      for (const a of el.attributes) if (!['href', 'id'].includes(a.name)) e.setAttribute(a.name, a.value);
      e.append(...[...el.childNodes].map((n) => n.cloneNode(true)));
      return e;
    };
    const copy = plain(li, 'div');
    copy.querySelectorAll('a').forEach((a) => a.replaceWith(plain(a, 'span')));
    night.append(copy);
    return copy;
  });
  root.append(skin, night);

  const calm = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(hover: none)');
  const css = getComputedStyle(document.documentElement), num = (n: string) => parseFloat(css.getPropertyValue(n)) / 1000;
  const hold = num('--motion-soak-hold'), uneven = num('--motion-soak-uneven');

  let width = 0, ends: number[] = [], h = new Float64Array(0), v = h;
  let row = -1, waves: Wave[] = [], now = 0, last = 0, raf = 0, p = { x: 0, y: 0 };

  const measure = () => {
    const r = root.getBoundingClientRect(), l = list.getBoundingClientRect();
    width = r.width;
    ends = items.map((li) => li.getBoundingClientRect().bottom - r.top);
    root.style.setProperty('--soak-top', `${l.top - r.top}px`);
    root.style.setProperty('--soak-side', `${l.left - r.left}px`);
    root.style.setProperty('--soak-width', `${l.width}px`);
  };
  const point = (i: number) => copies.forEach((c, k) => c.classList.toggle('on', k === i));
  const clear = () => {
    cancelAnimationFrame(raf); raf = 0; row = -1; waves = [];
    skin.style.clipPath = night.style.clipPath = '';
    root.classList.remove('soaked'); point(-1);
  };

  /** The last change that has reached a point, given how long each one takes to get there. */
  const arrived = (delay: (w: Wave) => number) => {
    for (let i = waves.length - 1; i > 0; i--) if (now - waves[i].t >= delay(waves[i])) return waves[i];
    return waves[0];
  };
  /** Moves the edge; returns how lively it still is. */
  const step = (dt: number) => {
    const was = h.slice(), latest = waves[waves.length - 1];
    let busy = 0;
    for (let i = 0; i < h.length; i++) {
      const x = i * STEP;
      const w = arrived((q) => (q.dir > 0 ? Math.abs(x - q.x) / 2300 : 0.1 + hold + uneven * noise(x / 120 + 3) + Math.abs(x - q.x) / 2400));
      let to = w.to;
      if (w !== latest && latest.dir < 0) to -= clamp(to - latest.to, 0, 150) * 0.13; // still stuck: it only gives a little
      // The edge leans out to meet a pointer that comes close to it.
      if (row >= 0 && row < ends.length - 1) to += clamp((44 - (ends[row] - p.y)) / 44) * 20 * Math.exp(-(((x - p.x) / 95) ** 2));
      const down = w.dir > 0, pull = was[Math.max(0, i - 1)] + was[Math.min(h.length - 1, i + 1)] - 2 * was[i];
      v[i] += ((down ? 2600 : 1500) * pull + (down ? 210 : 150) * (to - h[i]) - (down ? 15 : 19) * v[i]) * dt;
      h[i] += v[i] * dt;
      busy = Math.max(busy, Math.abs(v[i]), Math.abs(to - h[i]) * 4);
    }
    return busy;
  };
  const shape = (skinned: boolean) => {
    let d = 'M0 0';
    for (let i = 0; i < h.length; i++) {
      const extra = skinned ? SKIN * clamp(Math.abs(v[i]) / 260) * clamp(h[i] / 8) : 0;
      d += `L${i * STEP} ${Math.max(0, h[i] + extra).toFixed(1)}`;
    }
    return `path("${d}V0z")`;
  };
  const paint = () => {
    night.style.clipPath = shape(false); skin.style.clipPath = shape(true);
    root.classList.toggle('soaked', p.y < h[clamp(Math.round(p.x / STEP), 0, h.length - 1)]);
  };
  const frame = (t: number) => {
    let dt = Math.min(0.034, (t - last) / 1000), busy = 0;
    last = t;
    for (; dt > 1e-6; dt -= TICK) { const s = Math.min(dt, TICK); now += s; busy = step(s); }
    // Nothing moves while the edge is still stuck, so also wait for the last change to get everywhere.
    const spread = width / 2300 + 0.1 + hold + uneven;
    if (busy < 1.5 && now - waves[waves.length - 1].t > spread) {
      raf = 0;
      if (row < 0) clear(); else paint();
      return;
    }
    paint();
    raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf && waves.length) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  /** Black down to the end of row i (-1: none), spreading from the pointer. */
  const soak = (i: number) => {
    if (i === row) return;
    const to = i < 0 ? 0 : ends[i], dir = i > row ? 1 : -1;
    row = i;
    if (!waves.length) {
      h = new Float64Array(Math.ceil(width / STEP) + 1); v = new Float64Array(h.length);
      waves = [{ x: p.x, to: 0, dir: 1, t: now - 9 }];
    }
    if (calm.matches) {
      waves = [{ x: p.x, to, dir, t: now - 9 }]; h.fill(to); v.fill(0);
      if (i < 0) clear(); else paint();
      return;
    }
    waves.push({ x: p.x, to, dir, t: now });
    if (waves.length > 12) waves.shift();
  };
  const look = (x: number, y: number) => {
    const r = root.getBoundingClientRect();
    p = { x: x - r.left, y: y - r.top };
    const i = p.y < 0 ? -1 : ends.findIndex((e) => p.y < e), past = p.y >= 0 && i < 0;
    point(i);
    soak(past ? ends.length - 1 : i); // past the end, the whole list stays black
    if (!calm.matches) wake();
  };

  let at: { x: number; y: number } | null = null;
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || (e.target as Element).closest?.('.site-top')) return;
    at = { x: e.clientX, y: e.clientY }; look(at.x, at.y);
  }, { passive: true });
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) { at = null; point(-1); } });
  // A finger does not hover: the black follows the scroll, just past the middle of the screen, under the last touch.
  let finger = innerWidth / 2;
  addEventListener('touchstart', (e) => { finger = e.touches[0].clientX; }, { passive: true });
  addEventListener('scroll', () => {
    if (touch.matches) look(finger, innerHeight * 0.55); else if (at) look(at.x, at.y);
  }, { passive: true });
  // The keyboard moves it too. The real outline is under the black, so the copy shows its own.
  list.addEventListener('focusin', (e) => {
    const i = items.findIndex((li) => li.contains(e.target as Node));
    if (!(e.target as Element).matches(':focus-visible')) return;
    at = null; // the pointer takes over again when it moves
    const r = root.getBoundingClientRect(), b = items[i].getBoundingClientRect();
    look(r.left + width * 0.3, b.top + b.height / 2);
    copies[i].classList.add('focused');
  });
  list.addEventListener('focusout', () => copies.forEach((c) => c.classList.remove('focused')));
  new ResizeObserver(() => { const w = width, e = ends.join(); measure(); if (w !== width || e !== ends.join()) clear(); }).observe(root);
  measure();
}
