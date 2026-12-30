// Liquid edges. Where a day band meets a night band, the edge between them is the surface of a
// liquid: cross it and the colour you leave swells after the pointer into the band you enter,
// then settles. The red rule over a night band is the skin of that liquid.
// The surface is a row of springs. A canvas over each edge holds pixels only while it moves.
// It stops before words and buttons, and it is off with prefers-reduced-motion.
const STEP = 5, HALF = 66, LIFE = 1.5, LET_GO = 150, TICK = 1 / 120;
const WORDS = 'h1,h2,h3,p,li,a,.btn,fieldset';

type Edge = { look(x: number, y: number, now: number): void; leave(): void; reset(): void };

export function start() {
  const page = document.querySelector<HTMLElement>('.page');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!page || calm.matches) return;
  const bands = [...page.querySelectorAll<HTMLElement>('main > section, main > div > section, .site-foot')];
  const edges: Edge[] = [];
  bands.forEach((lower, i) => { if (i && night(lower) !== night(bands[i - 1])) edges.push(mount(page, bands[i - 1], lower)); });
  if (!edges.length) return;

  let at: { x: number; y: number } | null = null;
  const look = () => { if (at && !calm.matches) for (const e of edges) e.look(at.x, at.y, performance.now()); };
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { at = { x: e.clientX, y: e.clientY }; look(); } }, { passive: true });
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) { at = null; edges.forEach((q) => q.leave()); } });
  // A finger does not hover: the edge answers when it scrolls past the middle of the screen, under the last touch.
  addEventListener('touchstart', (e) => { at = { x: e.touches[0].clientX, y: innerHeight * 0.55 }; look(); }, { passive: true });
  // The page can also move under a still pointer.
  addEventListener('scroll', look, { passive: true });
  addEventListener('resize', () => edges.forEach((q) => q.reset()));
  calm.addEventListener('change', () => edges.forEach((q) => q.reset()));
}

const night = (el: Element) => el.closest('.cold') !== null;

function mount(page: HTMLElement, upper: HTMLElement, lower: HTMLElement): Edge {
  const cv = document.createElement('canvas'), g = cv.getContext('2d')!;
  cv.className = 'liquid-edge';
  cv.setAttribute('aria-hidden', 'true');
  cv.width = cv.height = 0;
  page.append(cv);
  const css = getComputedStyle(document.documentElement), tok = (n: string) => css.getPropertyValue(n).trim();
  const colour = (el: Element) => tok(night(el) ? '--color-ink' : '--color-paper');
  const above = colour(upper), below = colour(lower), red = tok('--color-eclipse');
  const lift = parseFloat(tok('--motion-wave-lift')), spread = parseFloat(tok('--motion-wave-spread'));
  const rule = parseFloat(getComputedStyle(lower).borderTopWidth) || 0;

  let w = 0, h = new Float32Array(0), v = h, words: { l: number; r: number; gap: number; dir: number }[] = [];
  let at: { x: number; y: number } | null = null, side = 0, seen = 0, speed = 0, last = 0, raf = 0;
  /** The crossing the surface is answering: 1 swells down, -1 swells up. */
  let pull: { dir: number; age: number } | null = null;

  const open = () => {
    const d = Math.min(devicePixelRatio || 1, 2), y0 = lower.getBoundingClientRect().top, range = document.createRange();
    w = page.clientWidth;
    h = new Float32Array(Math.ceil(w / STEP) + 1); v = new Float32Array(h.length);
    cv.width = Math.round(w * d); cv.height = 2 * HALF * d;
    cv.style.top = `${y0 - page.getBoundingClientRect().top - HALF}px`;
    g.setTransform(d, 0, 0, d, 0, HALF * d);
    words = [upper, lower].flatMap((band, i) => [...band.querySelectorAll(WORDS)].flatMap((el) => {
      if (el.closest('.sr-only')) return [];
      range.selectNodeContents(el);
      return (el.matches('.btn,fieldset') ? [el.getBoundingClientRect()] : [...range.getClientRects()])
        .map((r) => ({ l: r.left - 46, r: r.right + 46, gap: i ? r.top - y0 : y0 - r.bottom, dir: i ? 1 : -1, wide: r.width }))
        .filter((r) => r.wide > 1 && r.gap > 0 && r.gap < 2 * HALF);
    }));
  };
  /** How far the surface may swell at x before it reaches a word. */
  const room = (x: number, dir: number) => words.reduce((m, r) => (r.dir === dir && x > r.l && x < r.r ? Math.min(m, r.gap - 8) : m), 2 * HALF);
  const bell = (i: number, x: number, s: number) => Math.exp(-(((i * STEP - x) / s) ** 2));

  const step = (dt: number) => {
    if (pull) {
      pull.age += dt;
      const depth = at ? at.y * pull.dir : Infinity;
      if (!at || depth < -4 || depth > LET_GO || pull.age > LIFE) pull = null;
      else {
        const top = Math.min(room(at.x, pull.dir) * 0.8, lift, Math.max(20, depth + 16));
        for (let i = 0; i < h.length; i++) v[i] += 150 * dt * (pull.dir * top * bell(i, at.x, spread) - h[i]) * bell(i, at.x, spread * 1.8);
      }
    }
    for (let i = 0; i < h.length; i++) {
      const l = h[Math.max(0, i - 1)], r = h[Math.min(h.length - 1, i + 1)];
      v[i] += (5200 * (l + r - 2 * h[i]) - 70 * h[i] - 4.6 * v[i]) * dt;
    }
    for (let i = 0; i < h.length; i++) h[i] = Math.max(-lift, Math.min(lift, h[i] + v[i] * dt));
  };

  /** From the surface, lowered by `skin`, to the horizontal line `y`. */
  const fill = (paint: string, y: number, skin = 0) => {
    g.fillStyle = paint;
    g.beginPath();
    g.moveTo(0, y);
    for (let i = 0; i < h.length; i++) {
      const slope = (h[Math.min(h.length - 1, i + 1)] - h[Math.max(0, i - 1)]) / (2 * STEP);
      g.lineTo(i * STEP, h[i] + skin * Math.hypot(1, slope));
    }
    g.lineTo((h.length - 1) * STEP, y);
    g.fill();
  };
  const clipped = (y: number, tall: number, draw: () => void) => { g.save(); g.beginPath(); g.rect(0, y, w, tall); g.clip(); draw(); g.restore(); };
  const paint = () => {
    g.clearRect(0, -HALF, w, 2 * HALF);
    // The band below, where it climbs over the one above (and over its own still rule).
    clipped(-HALF, HALF + rule + 1, () => fill(below, HALF));
    // The band above, where it pours into the one below; first its red skin.
    if (rule) {
      g.save(); g.beginPath();
      g.moveTo(0, HALF); for (let i = 0; i < h.length; i++) g.lineTo(i * STEP, h[i]); g.lineTo((h.length - 1) * STEP, HALF); g.clip();
      fill(red, -HALF, rule); g.restore();
    }
    clipped(-1, HALF + 1, () => fill(above, -HALF));
  };

  const frame = (now: number) => {
    let dt = Math.min(0.034, (now - last) / 1000);
    last = now;
    for (; dt > 0; dt -= TICK) step(Math.min(dt, TICK));
    if (!pull && h.every((y, i) => Math.abs(y) < 0.12 && Math.abs(v[i]) < 2)) { reset(); return; }
    paint();
    raf = requestAnimationFrame(frame);
  };
  const reset = () => { cancelAnimationFrame(raf); raf = 0; pull = null; cv.width = cv.height = 0; };

  return {
    look(x, y, now) {
      const p = { x, y: y - lower.getBoundingClientRect().top };
      speed = at && now - seen < 120 ? (speed + Math.hypot(p.x - at.x, p.y - at.y) / Math.max(8, now - seen)) / 2 : 0;
      seen = now; at = p;
      const was = side;
      side = p.y < 0 ? -1 : 1;
      if (!was || was === side) return;
      if (!raf) { open(); last = now; raf = requestAnimationFrame(frame); }
      pull = { dir: side, age: 0 };
      const kick = side * (90 + 130 * Math.min(1, speed / 1.6));
      for (let i = 0; i < v.length; i++) v[i] += kick * bell(i, x, 60);
    },
    leave() { at = null; side = 0; },
    reset() { reset(); side = 0; },
  };
}
