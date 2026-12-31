// The screentone answers the pointer: dots swell around it and settle back when it leaves.
// Runs on every [data-tone] section. Dots keep clear of text and drawings.
// The canvas only holds pixels while the pointer is inside.
// Where a list soaks up the night (scripts/soak.ts), the same dots go on in white over the black.
// Without a mouse, or with reduced motion, the static texture stays as it is.
const STEP = 13, REACH = 150, SWELL = 3.4;

export function start() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-tone]').forEach(mount);
}

function mount(root: HTMLElement) {
  const night = root.querySelector<HTMLElement>('.soak-night');
  const layers = [root, ...(night ? [night] : [])].map((on) => {
    const cv = document.createElement('canvas');
    cv.className = 'tone-layer';
    cv.setAttribute('aria-hidden', 'true');
    on.prepend(cv);
    return { cv, ctx: cv.getContext('2d')!, colour: getComputedStyle(on).color };
  });
  let w = 0, h = 0, dots: { x: number; y: number }[] = [];

  const layout = () => {
    const box = root.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    w = box.width; h = box.height;
    for (const { cv, ctx } of layers) {
      cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    // Boxes the dots must not enter: text, buttons, links.
    const range = document.createRange();
    const walls = [...root.querySelectorAll('h1,h2,h3,p,li,dd,dt,.btn,.bars,canvas:not(.tone-layer)')].flatMap((el) => { range.selectNodeContents(el); return [...range.getClientRects(), ...(el.matches('.btn,.bars,canvas') ? [el.getBoundingClientRect()] : [])]; })
      .map((r) => ({ l: r.left - box.left - 10, r: r.right - box.left + 36, t: r.top - box.top - 6, b: r.bottom - box.top + 6 }));
    dots = [];
    for (let y = STEP / 2, row = 0; y < h; y += STEP * 0.9, row++) for (let x = row % 2 ? STEP / 2 : 0; x < w; x += STEP) {
      if (!walls.some((b) => x > b.l && x < b.r && y > b.t && y < b.b)) dots.push({ x, y });
    }
  };

  let to = { x: 0, y: 0 }, at = { x: 0, y: 0 }, on = 0, want = 0, raf = 0;
  const frame = () => {
    at.x += (to.x - at.x) * 0.14; at.y += (to.y - at.y) * 0.14; on += (want - on) * 0.09;
    const path = new Path2D();
    for (const p of dots) {
      const k = 1 - Math.hypot(p.x - at.x, p.y - at.y) / REACH;
      if (k <= 0) continue;
      const r = SWELL * on * k * k;
      if (r > 0.15) { path.moveTo(p.x + r, p.y); path.arc(p.x, p.y, r, 0, 6.283); }
    }
    for (const { ctx, colour } of layers) { ctx.clearRect(0, 0, w, h); ctx.fillStyle = colour; ctx.fill(path); }
    const idle = Math.abs(want - on) < 0.01 && Math.hypot(to.x - at.x, to.y - at.y) < 0.3;
    raf = idle ? 0 : requestAnimationFrame(frame);
    if (idle && !want) { for (const { cv } of layers) cv.width = cv.height = 0; dots = []; }
  };
  const wake = () => { raf ||= requestAnimationFrame(frame); };
  root.addEventListener('pointermove', (e) => {
    const b = root.getBoundingClientRect();
    if (!dots.length || b.width !== w || b.height !== h) layout();
    to = { x: e.clientX - b.left, y: e.clientY - b.top };
    if (want === 0 && on < 0.05) at = { ...to };
    want = 1; wake();
  }, { passive: true });
  root.addEventListener('pointerleave', () => { want = 0; wake(); });
}
