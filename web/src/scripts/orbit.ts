// Orbit: the brand's pointer motion. Values come from tokens.json (motion.*) via tokens.css.
// 1. The hero eclipse leans toward the cursor; the light escapes on the other side.
// 2. A small moon orbits the cursor. When the cursor rests it closes into a tiny eclipse.
//    Touch a dock with it and it stays there; pass the cursor over the dock to pick it up.
//    Where it is (carried, or on which dock of which page) survives navigation in sessionStorage.
// Off with prefers-reduced-motion and without a fine hovering pointer. Never hides the cursor;
// over text the moon shrinks to a dot.

type Pt = { x: number; y: number };
type State = { mode: 'carry' } | { mode: 'dock'; page: string; dock: string };

const KEY = 'orbit';
const TEXT = 'a,button,input,textarea,select,label,p,h1,h2,h3,h4,h5,h6,li,dt,dd,figcaption,blockquote,pre,code,td,th';

export function start() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  if (reduce.matches || !fine.matches) return;

  const root = document.documentElement;
  const css = getComputedStyle(root);
  const v = (n: string) => css.getPropertyValue(n).trim();
  const num = (n: string, d: number) => parseFloat(v(n)) || d;
  const T = {
    lean: num('--motion-lean', 0.45),
    orbit: num('--motion-orbit-radius', 22),
    speed: num('--motion-orbit-speed', 2.4),
    sun: num('--motion-eclipse-radius', 10),
    rest: num('--motion-rest', 350),
  };
  const C = { ink: v('--color-ink'), paper: v('--color-paper'), red: v('--color-eclipse') };

  root.classList.add('orbit');
  const cv = document.createElement('canvas');
  cv.className = 'orbit-layer';
  cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  const ctx = cv.getContext('2d')!;
  const size = () => {
    const d = devicePixelRatio || 1;
    cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  size();
  addEventListener('resize', size);

  // ---- pointer ----
  let p: Pt | null = null, lastMove = 0;
  const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') { p = { x: e.clientX, y: e.clientY }; lastMove = performance.now(); } };
  const onOut = (e: MouseEvent) => { if (!e.relatedTarget) p = null; };
  addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('mouseout', onOut);

  // ---- state ----
  const page = location.pathname.replace(/\/$/, '') || '/';
  const docks = [...document.querySelectorAll<HTMLElement>('[data-dock]')];
  const load = (): State => { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null') ?? null; } catch { return null as never; } };
  const save = (s: State) => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } };
  let state: State | null = load();
  if (!state && docks.length) state = { mode: 'dock', page, dock: docks[0].dataset.dock! };
  if (!state) state = { mode: 'carry' };
  if (state.mode === 'dock' && state.page === page && !docks.some((d) => d.dataset.dock === (state as { dock: string }).dock) && docks.length) {
    state = { mode: 'dock', page, dock: docks[0].dataset.dock! };
  }
  save(state);
  const here = () => (state!.mode === 'dock' && state!.page === page ? docks.find((d) => d.dataset.dock === (state as { dock: string }).dock) ?? null : null);
  const mark = () => docks.forEach((d) => d.classList.toggle('docked', d === here()));
  mark();
  const centre = (d: HTMLElement): Pt => {
    const r = (d.querySelector('.dock-ring') ?? d).getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  // ---- hero eclipse (lean) ----
  const svg = document.querySelector<SVGSVGElement>('svg[data-eclipse]');
  const hero = svg && (() => {
    const S = +svg.dataset.eclipse!, c = S / 2, R = S * 0.3, sx = c - R * 0.18;
    const disk = svg.querySelector<SVGCircleElement>('[data-disk]')!;
    const rim = svg.querySelector<SVGPathElement>('[data-rim]')!;
    const rays = [...svg.querySelectorAll<SVGLineElement>('[data-ray]')].map((el) => ({
      el, a: +el.dataset.ray!, r2: +el.dataset.r2!, even: el.dataset.even === '1',
    }));
    const o = { x: 0, y: 0 };
    let seen = true;
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(svg);
    return () => {
      let tx = 0, ty = 0;
      if (seen && p) {
        const b = svg.getBoundingClientRect(), k = b.width / S;
        const dx = p.x - (b.left + c * k), dy = p.y - (b.top + c * k), d = Math.hypot(dx, dy) || 1;
        const m = Math.min(1, d / 420) * T.lean * R;
        tx = (dx / d) * m; ty = (dy / d) * m;
      }
      const nx = o.x + (tx - o.x) * 0.08, ny = o.y + (ty - o.y) * 0.08;
      if (Math.abs(nx - o.x) < 0.01 && Math.abs(ny - o.y) < 0.01) return;
      o.x = nx; o.y = ny;
      const esc = Math.atan2(-o.y, -(R * 0.3 + o.x));
      const reach = (Math.hypot(o.x, o.y) / (T.lean * R)) * R * 0.21;
      disk.setAttribute('cx', (c + R * 0.12 + o.x).toFixed(2));
      disk.setAttribute('cy', (c + o.y).toFixed(2));
      const a1 = esc - 1.137, a2 = esc + 1.137;
      rim.setAttribute('d', `M ${(sx + R * Math.cos(a1)).toFixed(2)} ${(c + R * Math.sin(a1)).toFixed(2)} A ${R.toFixed(2)} ${R.toFixed(2)} 0 0 1 ${(sx + R * Math.cos(a2)).toFixed(2)} ${(c + R * Math.sin(a2)).toFixed(2)}`);
      for (const r of rays) {
        const cos = Math.cos(r.a - esc), lean = Math.max(0, cos), r2 = r.r2 + reach * lean * lean;
        r.el.setAttribute('x2', (c + Math.cos(r.a) * r2).toFixed(2));
        r.el.setAttribute('y2', (c + Math.sin(r.a) * r2).toFixed(2));
        const red = cos > 0.637 && r.even;
        r.el.setAttribute('stroke', red ? 'var(--color-eclipse)' : 'var(--color-ink)');
        r.el.setAttribute('stroke-width', red ? '0.9' : '0.6');
      }
    };
  })();

  // ---- moon ----
  // Over text = over the glyphs' own boxes, not the whole width of a block element.
  const range = document.createRange();
  const onGlyphs = (el: Element, x: number, y: number) => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(), i = 0; n && i < 80; n = walk.nextNode(), i++) {
      if (!n.textContent?.trim()) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (x > r.left - 8 && x < r.right + 8 && y > r.top - 8 && y < r.bottom + 8) return true;
    }
    return false;
  };
  const look = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y);
    const block = el && !el.closest('.dock') ? el.closest(TEXT) : null;
    return { text: !!block && (el!.closest('a,button,input,textarea,select') !== null || onGlyphs(block, x, y)), cold: !!el?.closest('.cold, .soaked') };
  };
  const eclipse = (c: Pt, m: Pt, e: number, cold: boolean) => {
    const fg = cold ? C.paper : C.ink, bg = cold ? C.ink : C.paper;
    if (e > 0.05) {
      ctx.globalAlpha = e; ctx.lineWidth = 1; ctx.strokeStyle = fg; ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(c.x, c.y, T.sun, 0, 6.283); ctx.fill(); ctx.stroke();
      const esc = Math.atan2(c.y - m.y, c.x - m.x);
      ctx.strokeStyle = C.red; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(c.x, c.y, T.sun, esc - 1.1, esc + 1.1); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.beginPath(); ctx.arc(m.x, m.y, 6 + e * 3.4, 0, 6.283);
    ctx.fillStyle = e > 0.5 ? fg : bg; ctx.fill();
    ctx.strokeStyle = fg; ctx.lineWidth = 1; ctx.stroke();
  };

  let t0 = 0, ang = 0, e = 0, de = 1, armed = false, noDock: HTMLElement | null = null;
  let cur: Pt | null = null, moon: Pt = { x: 0, y: 0 };
  const trail: Pt[] = [];
  let raf = 0;
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(50, t - (t0 || t)); t0 = t;
    hero?.();
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const parked = here();
    ang += (dt / 1000) * (parked ? T.speed * 0.45 : T.speed - (T.speed * 0.55) * e);

    if (state!.mode === 'dock') {
      if (!parked) return; // parked on another page
      const s = centre(parked);
      const tgt = { x: s.x + Math.cos(ang) * 4, y: s.y + Math.sin(ang) * 4 };
      de = Math.min(1, de + dt / 400);
      if (de < 1) { moon.x += (tgt.x - moon.x) * 0.15; moon.y += (tgt.y - moon.y) * 0.15; } else moon = tgt;
      eclipse(s, moon, de, look(s.x, s.y).cold);
      if (p) {
        const d = Math.hypot(p.x - s.x, p.y - s.y);
        if (d > 44) armed = true;
        if (armed && d < 16) {
          state = { mode: 'carry' }; save(state); mark();
          cur = { ...s }; e = 1; trail.length = 0; noDock = parked;
        }
      }
      return;
    }

    if (!p) { trail.length = 0; return; }
    const still = t - lastMove > T.rest;
    e += ((still ? 1 : 0) - e) * 0.07;
    const rad = T.orbit - (T.orbit - 4) * e;
    if (!cur) cur = { ...p };
    cur.x += (p.x - cur.x) * 0.25; cur.y += (p.y - cur.y) * 0.25;
    const m = { x: cur.x + Math.cos(ang) * rad, y: cur.y + Math.sin(ang) * rad };
    trail.push(m); if (trail.length > 16) trail.shift();

    if (noDock && Math.hypot(p.x - centre(noDock).x, p.y - centre(noDock).y) > 60) noDock = null;
    for (const d of docks) {
      if (d === noDock || !d.offsetParent) continue;
      const s = centre(d);
      if (Math.hypot(m.x - s.x, m.y - s.y) < 12 && Math.hypot(p.x - s.x, p.y - s.y) < 40) {
        state = { mode: 'dock', page, dock: d.dataset.dock! }; save(state); mark();
        moon = m; de = 0; armed = false; return;
      }
    }

    const at = look(p.x, p.y);
    ctx.fillStyle = at.cold ? C.paper : C.ink;
    if (at.text) { ctx.beginPath(); ctx.arc(m.x, m.y, 2, 0, 6.283); ctx.fill(); return; }
    for (let i = 0; i < trail.length - 1; i++) {
      ctx.globalAlpha = (i / trail.length) * 0.5 * (1 - e);
      ctx.beginPath(); ctx.arc(trail[i].x, trail[i].y, 0.9, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    eclipse(cur, m, e, at.cold);
  };
  raf = requestAnimationFrame(frame);

  // Turning reduced motion on mid-visit stops everything.
  reduce.addEventListener('change', () => {
    if (!reduce.matches) return;
    cancelAnimationFrame(raf); cv.remove(); root.classList.remove('orbit');
    removeEventListener('pointermove', onMove);
  });
}
