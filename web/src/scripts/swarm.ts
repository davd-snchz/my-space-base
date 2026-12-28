// Draws lib/swarm.ts and wires its controls. Each drone is a point with a line to every
// sample it owns. Tap a drone and it goes silent; tap anywhere else and a new one joins.
import { Swarm, TICK, TIMEOUT, MAX_DRONES, landmarks, domain, poses, type Pose, type Pt } from '../lib/swarm';

export function start() {
  document.querySelectorAll<HTMLElement>('[data-swarm]').forEach(mount);
}

function mount(root: HTMLElement) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const cv = root.querySelector('canvas')!, ctx = cv.getContext('2d')!;
  const count = root.querySelector('[data-count]')!, gap = root.querySelector('[data-gap]')!, said = root.querySelector('[data-said]')!;
  const plus = root.querySelector<HTMLButtonElement>('[data-add]')!, minus = root.querySelector<HTMLButtonElement>('[data-drop]')!;
  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue('--color-ink').trim(), red = css.getPropertyValue('--color-eclipse').trim(), paper = css.getPropertyValue('--color-paper').trim();

  const swarm = new Swarm(30);
  let fold: number[] = [...poses.open], want: readonly number[] = poses.open;
  swarm.samples = domain(landmarks(fold));

  let w = 0, h = 0, k = 1;
  const px = (p: Pt) => ({ x: w / 2 + p.x * k, y: h / 2 + p.y * k });
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
    w = r.width; h = r.height; k = Math.min(h / 6.7, w / 4.4);
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    draw(1);
  };

  let hover: number | null = null;
  const prev = new Map<number, Pt>();
  // Lines grow out of a drone as it gets to its place: 0 on the way, 1 once there.
  const reach = new Map<number, number>();
  const ramp = (v: number, from: number, to: number) => { const t = Math.max(0, Math.min(1, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
  function draw(t: number) {
    ctx.clearRect(0, 0, w, h);
    // Between two ticks (20 Hz) drones are drawn where they are on the way.
    const at = swarm.drones.map((d) => { const p = prev.get(d.id) ?? d; return px({ x: p.x + (d.x - p.x) * t, y: p.y + (d.y - p.y) * t }); });
    ctx.lineWidth = 0.7;
    const long = 1.1 * Math.sqrt(30 / swarm.flying.length); // fewer drones, bigger cells, longer lines
    swarm.owner.forEach((o, i) => {
      const d = swarm.drones[o]; if (!d) return;
      const s = px(swarm.samples[i]), p = at[o], m = Math.hypot(s.x - p.x, s.y - p.y) / k;
      const grown = (reach.get(d.id) ?? 0) * ramp(m, long * 1.5, long), lit = d.down !== undefined || d.id === hover;
      ctx.strokeStyle = lit ? red : ink;
      const alpha = d.down !== undefined ? 1 - d.down / (TIMEOUT * 1.2) : lit ? 1 : 0.5;
      if (grown > 0.01) {
        ctx.globalAlpha = alpha * grown;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + (s.x - p.x) * grown, p.y + (s.y - p.y) * grown); ctx.stroke();
      }
      ctx.globalAlpha = Math.max(0.3, alpha * grown); // the hand itself is always there, faint
      ctx.fillStyle = lit ? red : ink; ctx.beginPath(); ctx.arc(s.x, s.y, 0.9, 0, 7); ctx.fill();
    });
    ctx.globalAlpha = 1;
    swarm.drones.forEach((d, i) => {
      const p = at[i], down = d.down !== undefined, lit = down || d.id === hover;
      ctx.beginPath(); ctx.arc(p.x, p.y, lit ? 6.5 : 4.5, 0, 7);
      ctx.fillStyle = down ? paper : lit ? red : ink; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = lit ? red : paper; ctx.stroke();
    });
  }

  const text = (el: Element, s: string) => { if (el.textContent !== s) el.textContent = s; };
  const report = () => {
    const n = swarm.flying.length, c = swarm.closest();
    text(count, `${n} ${n === 1 ? 'drone' : 'drones'}`);
    text(gap, Number.isFinite(c) ? `${c.toFixed(2)} m between the closest two` : 'nobody to bump into');
    plus.disabled = n >= MAX_DRONES; minus.disabled = n <= 1;
  };
  const step = () => {
    let moved = false;
    fold = fold.map((f, i) => { const d = want[i] - f; if (Math.abs(d) < 0.002) return want[i]; moved = true; return f + d * 0.12; });
    if (moved) swarm.samples = domain(landmarks(fold));
    prev.clear(); swarm.drones.forEach((d) => prev.set(d.id, { x: d.x, y: d.y }));
    swarm.tick();
    for (const id of reach.keys()) if (!swarm.drones.some((d) => d.id === id)) reach.delete(id);
    for (const d of swarm.drones) { const r = reach.get(d.id) ?? 0; reach.set(d.id, r + (ramp(d.far, 0.7, 0.15) - r) * 0.12); }
  };
  // Reduced motion: no flight, only where they end up.
  const settle = () => { for (let i = 0; i < 400; i++) step(); prev.clear(); report(); draw(1); };

  let raf = 0, last = 0, acc = 0, lastReport = 0;
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame);
    acc = Math.min(acc + (t - (last || t)) / 1000, 0.2); last = t;
    while (acc >= TICK) { step(); acc -= TICK; }
    draw(acc / TICK);
    if (t - lastReport > 250) { report(); lastReport = t; }
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
  const act = (what: string) => { said.textContent = what; report(); if (still.matches) settle(); };

  const drop = (d = swarm.flying[Math.floor(Math.random() * swarm.flying.length)]) => {
    if (swarm.flying.length < 2) return;
    swarm.drop(d); act(`Drone ${d.id} is down. The others close the gap.`);
  };
  const add = (p?: Pt) => { if (swarm.add(p)) act('A new drone joins. The others make room.'); };

  const where = (e: MouseEvent) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - w / 2) / k, y: (e.clientY - r.top - h / 2) / k }; };
  cv.addEventListener('click', (e) => {
    const p = where(e), d = swarm.nearest(p, 16 / k);
    if (d) drop(d); else add(p);
  });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    hover = swarm.nearest(where(e), 16 / k)?.id ?? null;
    cv.style.cursor = hover === null ? 'copy' : 'pointer';
    if (!raf) draw(1);
  });
  cv.addEventListener('pointerleave', () => { hover = null; if (!raf) draw(1); });
  plus.addEventListener('click', () => add());
  minus.addEventListener('click', () => drop());
  root.querySelectorAll<HTMLInputElement>('input[type=radio]').forEach((r) => r.addEventListener('change', () => {
    want = poses[r.value as Pose]; act(`Hand: ${r.value}.`);
  }));

  new ResizeObserver(size).observe(cv);
  // Runs only while it is on screen, so the drones take off when you get there.
  new IntersectionObserver(([e]) => {
    stop();
    if (!e.isIntersecting) return;
    if (still.matches) settle(); else raf = requestAnimationFrame(frame);
  }, { threshold: 0.25 }).observe(cv);
}
