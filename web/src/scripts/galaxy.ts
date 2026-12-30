// Draws the galaxy of components/Galaxy.astro and lets you point at its stars, pull them and turn it.
// The geometry follows Techie's: four golden spirals around now, and a star is closer the less time it has left.
import { swing, THREAD, type Pull, type Spot, type Tied } from '../lib/pull';

type Shape = 'close' | 'open' | 'event';
/** `link` is what a bright star opens. The small ones have none: they are only sky. */
type Star = { arm: number; days: number; shape: Shape; size: number; pull: Pull | null; urgent?: boolean; link?: HTMLAnchorElement; why?: string };
type Seen = Tied & { star: Star; r: number; x: number; y: number; depth: number };
type Box = [left: number, top: number, right: number, bottom: number];

const RAD = Math.PI / 180, PHI = (1 + Math.sqrt(5)) / 2, DAY = 864e5, MARGIN = 12;

export function start() {
  document.querySelectorAll<HTMLElement>('[data-galaxy]').forEach(mount);
}

/** What the list says, with its real dates counted from today. */
function readStars(root: HTMLElement): Star[] {
  return [...root.querySelectorAll<HTMLAnchorElement>('a[data-arm]')].flatMap((link) => {
    const { arm, days: fixed, date, shape, urgent, why } = link.dataset;
    const days = date ? Math.round((+new Date(`${date}T00:00`) - new Date().setHours(0, 0, 0, 0)) / DAY) : +fixed!;
    if (days < 0) { link.closest('li')!.remove(); return []; }
    const left = !date ? '' : days === 0 ? 'Today. ' : `In ${days} ${days === 1 ? 'day' : 'days'}. `;
    if (left) link.textContent = `${link.dataset.name}. ${left}${why}`;
    const size = days <= 7 ? 32 : days <= 20 ? 25 : days <= 60 ? 20 : 17;
    return [{ arm: +arm!, days, shape: shape as Shape, size, pull: null, urgent: urgent !== undefined, link, why: left + why }];
  });
}

/** The same small stars on every visit. */
function smallStars(): Star[] {
  let seed = 41;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const shapes: Shape[] = ['close', 'close', 'event', 'open'];
  return Array.from({ length: 64 }, (_, i) => ({ arm: i % 4, days: 3 + 560 * random() ** 2.1, shape: shapes[Math.floor(random() * 4)], size: 4.5 + random() * 3.5, pull: null }));
}

function mount(root: HTMLElement) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const cv = root.querySelector('canvas')!, g = cv.getContext('2d')!, tip = root.querySelector<HTMLAnchorElement>('.tip')!;
  const [tipName, tipWhy, tipTo] = [...tip.children];
  const css = getComputedStyle(document.documentElement), colourOf = (n: string) => css.getPropertyValue(n).trim();
  const INK = colourOf('--color-ink'), PAPER = colourOf('--color-paper'), MUTED = colourOf('--color-muted'), URGENT = colourOf('--guest-techie-urgent');
  const bright = readStars(root), small = smallStars();

  let w = 0, h = 0, fitTo = +root.querySelector<HTMLInputElement>('input:checked')!.value, fit = fitTo, angle = 150, speed = 0;
  let spots: Seen[] = [], sky: Seen[] = [], mask: HTMLCanvasElement | null = null;

  // ---- the hand ----
  let ptr: Spot | null = null, from: Spot | null = null, moved = false;
  let held: { star: Star; grip: Spot | null } | null = null;
  let on: Star | null = null, pinned: Star | null = null, focused: Star | null = null;
  const where = (e: MouseEvent): Spot => { const b = root.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  const nearest = (p: Spot, reach: number, among = spots) => {
    let best: Star | null = null, least = reach;
    for (const s of among) { const d = Math.hypot(s.x - p.x, s.y - p.y) - s.reach * 0.3; if (d < least) { least = d; best = s.star; } }
    return best;
  };
  const inTip = (p: Spot) => !!on && p.x > tip.offsetLeft - 10 && p.x < tip.offsetLeft + tip.offsetWidth + 10 && p.y > tip.offsetTop - 10 && p.y < tip.offsetTop + tip.offsetHeight + 10;
  const letGo = () => { from = held = null; };
  /** The words and the buttons over the galaxy answer for themselves. */
  const isOver = (e: Event) => (e.target as Element).closest('.over > *, fieldset') !== null;

  root.addEventListener('pointerdown', (e) => {
    moved = false;
    if (isOver(e) || e.button > 0) return;
    const p = where(e);
    from = p;
    // A finger turns and selects, as in Techie: pulling would fight with the scroll.
    if (e.pointerType === 'touch') { if (!inTip(p)) pinned = nearest(p, 36); return; }
    ptr = p;
    const star = calm.matches || inTip(p) ? null : nearest(p, 10) ?? nearest(p, 6, sky);
    if (star) held = { star, grip: null };
  });
  root.addEventListener('pointermove', (e) => {
    const p = where(e), touch = e.pointerType === 'touch';
    if (!touch) { ptr = isOver(e) ? null : p; if (!e.buttons) letGo(); }
    if (!from) return;
    if (!moved) {
      if (Math.hypot(p.x - from.x, p.y - from.y) <= 6) return;
      moved = true;
      if (!touch) root.setPointerCapture(e.pointerId); // so that it is followed outside the band
      const s = held && [...spots, ...sky].find((x) => x.star === held!.star);
      if (s) held!.grip = { x: from.x - s.x, y: from.y - s.y };
    }
    if (held) ptr = p; else angle -= (p.x - from.x) * 0.2;
    from = p;
  });
  root.addEventListener('pointerup', letGo);
  root.addEventListener('pointercancel', letGo);
  root.addEventListener('pointerleave', () => { ptr = null; if (!moved) letGo(); });
  // What was a drag never opens a link. On the star itself, a click is a click on its link.
  root.addEventListener('click', (e) => {
    if (moved) { e.preventDefault(); moved = false; }
    else if (e.target === cv && ptr && on) on.link!.dispatchEvent(new MouseEvent('click', { bubbles: false, cancelable: true, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey }));
  });
  root.addEventListener('dragstart', (e) => e.preventDefault());
  root.querySelectorAll('input').forEach((i) => i.addEventListener('change', () => { fitTo = +i.value; }));
  for (const star of bright) {
    star.link!.addEventListener('focus', () => { focused = star; });
    star.link!.addEventListener('blur', () => { focused = null; });
  }

  // ---- the tip ----
  let grow = 0, away = 0, side: string | null = null;
  function speak(star: Star | null) {
    on = star; side = null; grow = calm.matches ? 1 : 0;
    tip.hidden = !star;
    if (!star?.link) return;
    const { name, to } = star.link.dataset;
    tip.href = star.link.href;
    tip.classList.toggle('urgent', !!star.urgent);
    tipName.textContent = name!; tipWhy.textContent = star.why!;
    tipTo.textContent = `${to} ${star.link.origin === location.origin ? '→' : '↗'}`;
  }
  function placeTip(s: Seen, hole: Spot) {
    const W = tip.offsetWidth, H = tip.offsetHeight, far = s.reach * 1.45 + 8;
    const x = Math.max(MARGIN, Math.min(w - W - MARGIN, s.x - W / 2)), y = Math.max(MARGIN, Math.min(h - H - MARGIN, s.y - H / 2));
    const at: Record<string, [number, number]> = { right: [s.x + far, y], left: [s.x - far - W, y], down: [x, s.y + far], up: [x, s.y - far - H] };
    const fits = (k: string) => at[k][0] >= MARGIN && at[k][0] + W <= w - MARGIN && at[k][1] >= MARGIN && at[k][1] + H <= h - MARGIN;
    if (!side || !fits(side)) side = (s.x > hole.x ? ['right', 'left', 'down', 'up'] : ['left', 'right', 'down', 'up']).find(fits) ?? 'down';
    tip.style.left = `${at[side][0]}px`; tip.style.top = `${at[side][1]}px`; tip.style.opacity = String(grow);
  }

  // ---- shapes ----
  function needles(x: number, y: number, r: number, points: number, waist: number, minor = 0) {
    const n = minor ? points * 2 : points;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (-90 + (i * 360) / n) * RAD, b = a + Math.PI / n, far = minor && i % 2 ? r * minor : r;
      g.lineTo(x + far * Math.cos(a), y + far * Math.sin(a));
      g.lineTo(x + r * waist * Math.cos(b), y + r * waist * Math.sin(b));
    }
    g.closePath();
  }
  function mark({ shape, urgent }: Star, x: number, y: number, r: number) {
    g.fillStyle = urgent ? URGENT : PAPER;
    if (shape === 'event') { needles(x, y, r * 0.8, 12, 0.5); g.fill(); return; }
    needles(x, y, r, 4, shape === 'open' ? 0.28 : 0.17, urgent ? 0.45 : 0);
    if (shape !== 'open') { g.fill(); return; }
    g.fillStyle = INK; g.fill();
    g.strokeStyle = PAPER; g.lineWidth = r > 10 ? 1.6 : 1; g.stroke();
  }

  /** Lines fade before they reach any words. */
  function clearing() {
    const c = document.createElement('canvas'), p = c.getContext('2d')!, box = root.getBoundingClientRect(), range = document.createRange();
    c.width = Math.max(1, w); c.height = Math.max(1, h);
    p.filter = 'blur(16px)';
    for (const el of root.querySelectorAll('[data-clear]')) {
      range.selectNodeContents(el);
      for (const r of range.getClientRects()) { const b: Box = [r.left - box.left - 14, r.top - box.top - 10, r.width + 28, r.height + 20]; p.fillRect(...b); }
    }
    return c;
  }

  // ---- one frame ----
  function draw(dt: number) {
    const still = calm.matches, u = Math.max(0.62, Math.min(1.25, w / 1180)), centre = { x: w * 0.5, y: h * (w < 900 ? 0.6 : 0.57) };
    const hole = 62 * u, first = hole * 1.62, edge = w < 700 ? 235 : 560 * u, reach = edge * 1.9, tilt = 0.95, roll = -9 * RAD;
    fit += (fitTo - fit) * (still ? 1 : 1 - Math.exp(-dt * 5));
    const turning = !!from && !held;
    speed += ((still || turning ? 0 : on || held ? 0.15 : 2.2) - speed) * Math.min(1, dt * 4);
    angle += speed * dt;

    const place = (r: number, arm: number) => {
      const a = (arm * 90 + (Math.log(r / hole) / Math.log(PHI)) * 90 + angle) * RAD, py = r * Math.sin(a), depth = -py * Math.sin(tilt), s = 1500 / (1500 + depth);
      const x = r * Math.cos(a) * s, y = py * Math.cos(tilt) * s;
      return { x: centre.x + x * Math.cos(roll) - y * Math.sin(roll), y: centre.y + x * Math.sin(roll) + y * Math.cos(roll), s, depth };
    };
    const seat = (star: Star, size: number): Seen[] => {
      const r = first + (edge - first) * (star.days / fit) ** (0.75 - 0.22 * Math.min(1, fit / 330));
      if (r > reach) { star.pull = null; return []; }
      const { x, y, s, depth } = place(r, star.arm);
      return [{ star, r, x, y, depth, home: { x, y }, reach: size * s, pull: star.pull }];
    };

    // Where each star is: its place, plus how far it is pulled.
    spots = bright.flatMap((s) => seat(s, s.size * Math.max(0.8, u)));
    sky = small.flatMap((s) => seat(s, s.size)).filter((k) => k.pull || !spots.some((s) => Math.hypot(s.home.x - k.home.x, s.home.y - k.home.y) < s.reach + k.reach + 6));
    const all = [...spots, ...sky];
    if (still) { held = null; for (const s of all) s.pull = null; }
    const hand = held?.grip && ptr ? all.find((s) => s.star === held!.star) ?? null : null;
    swing(all, hand && { star: hand, to: { x: ptr!.x - held!.grip!.x - hand.home.x, y: ptr!.y - held!.grip!.y - hand.home.y } }, dt, THREAD * Math.max(0.8, u));
    for (const s of all) { s.star.pull = s.pull; s.x += s.pull?.x ?? 0; s.y += s.pull?.y ?? 0; }

    // Who speaks: the keyboard first, then the mouse, then the last star a finger touched. Nobody by default.
    let next = focused ?? (moved && from ? null : ptr ? (on && inTip(ptr) ? on : nearest(ptr, 26)) : pinned);
    if (!next && on && !focused && ptr && !from && away < 0.18) { away += dt; next = on; } else away = 0; // time to cross from the star to its tip
    if (next && !spots.some((s) => s.star === next)) next = null;
    if (next !== on) speak(next);
    grow += (1 - grow) * (1 - Math.exp(-dt * 9));
    root.style.cursor = moved && from ? 'grabbing' : on ? 'pointer' : 'grab';
    const me = spots.find((s) => s.star === on) ?? null, colour = (s: Seen) => (s.star.urgent ? URGENT : PAPER);

    g.clearRect(0, 0, w, h);
    g.lineJoin = 'miter'; g.miterLimit = 20;
    g.strokeStyle = MUTED; g.lineWidth = 1.2; g.globalAlpha = 0.6;
    for (let arm = 0; arm < 4; arm++) {
      g.beginPath();
      for (let r = hole; r < reach; r *= 1.02) { const p = place(r, arm); g.lineTo(p.x, p.y); }
      g.stroke();
    }
    g.globalAlpha = 1;

    if (me) { // its blade leaves the black hole and follows the curve to a point
      const one: Spot[] = [], other: Spot[] = [], end = hole + (me.r - hole) * grow;
      for (let i = 0; i <= 70; i++) {
        const r = hole + ((end - hole) * i) / 70, p = place(r, me.star.arm), q = place(r + 2, me.star.arm);
        const l = Math.hypot(q.x - p.x, q.y - p.y) || 1, half = 11 * (1 - i / 70) + 0.6, nx = (-(q.y - p.y) / l) * half, ny = ((q.x - p.x) / l) * half;
        one.push({ x: p.x + nx, y: p.y + ny }); other.unshift({ x: p.x - nx, y: p.y - ny });
      }
      g.beginPath(); for (const p of [...one, ...other]) g.lineTo(p.x, p.y); g.closePath();
      g.fillStyle = colour(me); g.fill();
    }
    // The thread that ties a pulled star to its place gets thinner as it stretches.
    for (const s of all) {
      const far = s.pull ? Math.hypot(s.pull.x, s.pull.y) : 0;
      if (far <= (s === hand ? 0 : 5)) continue;
      g.beginPath(); g.moveTo(s.home.x, s.home.y); g.lineTo(s.x, s.y);
      g.strokeStyle = colour(s); g.lineWidth = 3.4 - 2.2 * Math.min(1, far / THREAD); g.stroke();
      needles(s.home.x, s.home.y, 7, 4, 0.71);
      g.fillStyle = INK; g.fill(); g.lineWidth = 1.6; g.stroke();
    }

    const paint = (s: Seen) => {
      g.globalAlpha = s.star.link ? (me && s !== me ? 0.55 : 1) : 0.42 * (me ? 0.45 : 1);
      mark(s.star, s.x, s.y, s === me ? s.reach * (1 + 0.45 * grow) : s.reach);
      g.globalAlpha = 1;
    };
    const ring = (a: number, b: number) => {
      g.beginPath();
      for (let t = a; t <= b; t += 3) {
        const x = first * Math.cos(t * RAD), y = first * Math.sin(t * RAD), sy = y * Math.cos(tilt), s = 1500 / (1500 - y * Math.sin(tilt));
        g.lineTo(centre.x + (x * Math.cos(roll) - sy * Math.sin(roll)) * s, centre.y + (x * Math.sin(roll) + sy * Math.cos(roll)) * s);
      }
      g.stroke();
    };
    const line = () => { g.strokeStyle = PAPER; g.lineWidth = 2.5; };
    const others = [...sky, ...spots].filter((s) => s !== me && s !== hand);
    others.filter((s) => s.depth > 0).forEach(paint);
    line(); ring(180, 360);
    g.beginPath(); g.arc(centre.x, centre.y, hole, 0, 7); g.fillStyle = INK; g.fill(); g.stroke();
    ring(0, 180);
    others.filter((s) => s.depth <= 0).forEach(paint);

    mask ??= clearing();
    g.globalCompositeOperation = 'destination-out'; g.drawImage(mask, 0, 0, w, h); g.globalCompositeOperation = 'source-over';
    if (hand) paint(hand);
    if (me && me !== hand) {
      paint(me);
      if (focused) { g.beginPath(); g.arc(me.x, me.y, me.reach * 1.45 + 8, 0, 7); g.strokeStyle = PAPER; g.lineWidth = 2; g.stroke(); }
      placeTip(me, centre);
    }
  }

  // ---- only while it is on screen ----
  let raf = 0, last = 0;
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    if (w && h) draw(dt || 1 / 60);
  };
  new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight; mask = null;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    g.setTransform(d, 0, 0, d, 0, 0);
  }).observe(cv);
  document.fonts.ready.then(() => { mask = null; });
  new IntersectionObserver((e) => {
    cancelAnimationFrame(raf); raf = last = 0;
    if (e[e.length - 1].isIntersecting) raf = requestAnimationFrame(frame);
  }).observe(cv);
}
