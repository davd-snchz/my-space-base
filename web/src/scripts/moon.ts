// Tonight's moon, dotted. The phase is the real one for the visitor's date; drag it (or use
// the arrow keys) to travel through the month.
const SYNODIC = 29.530588853;
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const NAMES = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];

export function start() {
  document.querySelectorAll<HTMLElement>('[data-moon]').forEach(mount);
}

function mount(root: HTMLElement) {
  const cv = root.querySelector('canvas')!, ctx = cv.getContext('2d')!, input = root.querySelector('input')!, out = root.querySelector('output')!;
  const paper = getComputedStyle(root).color, R = 1;
  // Fixed seed: the same moon on every visit.
  let seed = 19; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dots = Array.from({ length: 2600 }, () => {
    const a = rnd() * 6.283, d = Math.sqrt(rnd()) * R, x = Math.cos(a) * d, y = Math.sin(a) * d;
    return { x, y, z: Math.sqrt(Math.max(0, 1 - x * x - y * y)), r: 0.5 + rnd() * 0.9 };
  });
  const day = 864e5, now = Date.now();
  let shown = 0;
  const draw = () => {
    const d = Math.min(devicePixelRatio || 1, 2), size = cv.clientWidth;
    if (cv.width !== Math.round(size * d)) { cv.width = cv.height = Math.round(size * d); }
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, size, size); ctx.fillStyle = paper;
    const age = ((((now + shown * day - NEW_MOON) / day) % SYNODIC) + SYNODIC) % SYNODIC, phase = (age / SYNODIC) * 2 * Math.PI;
    const sx = Math.sin(phase), sz = -Math.cos(phase), c = size / 2, k = c * 0.96;
    for (const p of dots) {
      const light = p.x * sx + p.z * sz;
      ctx.globalAlpha = light > 0 ? 0.35 + 0.65 * Math.min(1, light * 1.6) : 0.13; // the hidden side stays, barely
      ctx.beginPath(); ctx.arc(c + p.x * k, c + p.y * k, p.r * (light > 0 ? 1 : 0.7) * (size / 380), 0, 6.283); ctx.fill();
    }
  };
  const read = () => {
    const off = +input.value, age = ((((now + off * day - NEW_MOON) / day) % SYNODIC) + SYNODIC) % SYNODIC;
    const lit = Math.round(((1 - Math.cos((age / SYNODIC) * 2 * Math.PI)) / 2) * 100), name = NAMES[Math.round((age / SYNODIC) * 8) % 8];
    const when = off === 0 ? 'Tonight' : new Date(now + off * day).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    out.textContent = `${when}: ${name.toLowerCase()}, ${lit}% lit`;
    input.setAttribute('aria-valuetext', out.textContent);
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0;
  const glide = () => {
    const d = +input.value - shown;
    shown = still.matches || Math.abs(d) < 0.02 ? +input.value : shown + d * 0.14;
    draw(); raf = shown === +input.value ? 0 : requestAnimationFrame(glide);
  };
  input.addEventListener('input', () => { read(); raf ||= requestAnimationFrame(glide); });
  new ResizeObserver(draw).observe(cv);
  read();
}
