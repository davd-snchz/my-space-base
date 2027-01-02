// Dark wallpapers: white line art on ink, no text, one red element per image.
// Each concept is drawn for any canvas; `tall` moves the subject below the
// lock-screen clock on phones. Colours only through token variables.

const INK = 'var(--color-ink)', LIGHT = 'var(--color-paper)', RED = 'var(--color-eclipse)';
const f = (n) => +n.toFixed(1);
function rng(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}
const svg = (W, H, body) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${body}</svg>`;

/** Total eclipse: a dark disk, a corona of hairline rays, a red crescent escaping on the left. */
function eclipse(W, H, tall) {
  const r = rng(3), u = Math.min(W, H) / 1080;
  const cx = W / 2, cy = tall ? H * 0.56 : H / 2, R = Math.min(W, H) * (tall ? 0.2 : 0.17);
  const rays = [];
  for (let i = 0; i < 420; i++) {
    const a = (i / 420) * Math.PI * 2 + r() * 0.01;
    const long = r() ** 2.2;
    const r1 = R * (1.06 + r() * 0.05), r2 = R * (1.35 + long * (tall ? 1.6 : 2.3));
    rays.push(`<line x1="${f(cx + Math.cos(a) * r1)}" y1="${f(cy + Math.sin(a) * r1)}" x2="${f(cx + Math.cos(a) * r2)}" y2="${f(cy + Math.sin(a) * r2)}" stroke-opacity="${f(0.25 + r() * 0.6)}"/>`);
  }
  return svg(W, H, `
    <g stroke="${LIGHT}" stroke-width="${f(0.9 * u)}">${rays.join('')}</g>
    <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 1.02)}" fill="none" stroke="${LIGHT}" stroke-opacity=".5" stroke-width="${f(0.8 * u)}"/>
    <circle cx="${f(cx - R * 0.045)}" cy="${f(cy)}" r="${f(R)}" fill="${RED}"/>
    <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="${INK}"/>`);
}

/** Far side: a stippled moon lit from the upper right over line-art ridges; one red light on a summit. */
function farSide(W, H, tall) {
  const r = rng(17), u = Math.min(W, H) / 1080;
  const R = Math.min(W, H) * (tall ? 0.3 : 0.27);
  const mx = tall ? W * 0.62 : W * 0.7, my = tall ? H * 0.4 : H * 0.36;
  const craters = Array.from({ length: 9 }, () => [(r() - 0.5) * 1.4, (r() - 0.5) * 1.4, 0.08 + r() * 0.16]);
  const dots = [];
  for (let i = 0; i < (tall ? 22000 : 36000); i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r());
    const x = Math.cos(a) * d, y = Math.sin(a) * d;
    let lit = Math.max(0, (x - y) / 1.6 + 0.35 + Math.sqrt(1 - d * d) * 0.2);
    for (const [kx, ky, kr] of craters) if (Math.hypot(x - kx, y - ky) < kr) lit *= 0.55;
    if (r() > lit ** 2.2) continue;
    dots.push(`<circle cx="${f(mx + x * R)}" cy="${f(my + y * R)}" r="${f((0.5 + r() * 1.2) * u)}"/>`);
  }
  // ridges, back to front: each hides what is behind it
  const ridges = [];
  let summit = null;
  const layers = 3;
  for (let k = 0; k < layers; k++) {
    const base = H * (tall ? 0.7 : 0.72) + k * H * (tall ? 0.08 : 0.12), amp = H * (tall ? 0.1 : 0.2) * (1 - k * 0.25);
    const pts = [];
    const n = 140, phase = r() * 6;
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * W, t = i / n;
      const y = base - amp * (0.7 * Math.abs(Math.sin(t * (tall ? 2.2 : 3.1) + phase)) ** 1.6 + 0.2 * Math.sin(t * 11 + phase * 2) + 0.05 * (r() - 0.5));
      pts.push([x, y]);
    }
    if (k === 1) summit = pts.slice(6, n - 6).reduce((a, b) => (b[1] < a[1] ? b : a));
    const d = 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L');
    // a few contour lines under each ridge
    const contours = [1, 2, 3].map((j) => `<path d="M${pts.map((p, i) => `${f(p[0])} ${f(p[1] + j * H * 0.012 + Math.sin(i * 0.7 + j) * H * 0.004)}`).join(' L')}" fill="none" stroke="${LIGHT}" stroke-opacity="${f(0.22 - j * 0.05)}" stroke-width="${f(0.8 * u)}"/>`);
    ridges.push(`<path d="${d} L${W} ${H} L0 ${H} Z" fill="${INK}"/>${contours.join('')}<path d="${d}" fill="none" stroke="${LIGHT}" stroke-opacity="${f(0.45 + k * 0.18)}" stroke-width="${f((1 + k * 0.3) * u)}" stroke-linejoin="round"/>`);
  }
  return svg(W, H, `<g fill="${LIGHT}">${dots.join('')}</g>${ridges.join('')}
    <circle cx="${f(summit[0])}" cy="${f(summit[1] - 6 * u)}" r="${f(6 * u)}" fill="${RED}"/>`);
}

/** First light: rays rising from behind the horizon, broken reflection below; one red ray. */
function horizon(W, H, tall) {
  const r = rng(29), u = Math.min(W, H) / 1080;
  const y0 = tall ? H * 0.68 : H * 0.7, cx = W / 2, R = Math.min(W, H) * 0.1;
  const rays = [];
  const n = 181;
  for (let i = 0; i < n; i++) {
    const a = Math.PI + (i / (n - 1)) * Math.PI;
    if (Math.abs(Math.sin(a)) < 0.03) continue;
    const r2 = i === 104 || i === 105 ? R * (tall ? 5.8 : 5) : R * (1.7 + r() ** 1.8 * (tall ? 5.5 : 4.6));
    const red = i === 104 || i === 105;
    rays.push(`<line x1="${f(cx + Math.cos(a) * R * 1.25)}" y1="${f(y0 + Math.sin(a) * R * 1.25)}" x2="${f(cx + Math.cos(a) * r2)}" y2="${f(y0 + Math.sin(a) * r2)}" stroke="${red ? RED : LIGHT}" stroke-width="${f((red ? 1.6 : 0.9) * u)}" stroke-opacity="${red ? 1 : f(0.3 + r() * 0.6)}"/>`);
  }
  // reflection: short horizontal dashes, wide and dense near the horizon
  const refl = [];
  for (let y = y0 + 10 * u, k = 0; y < H; k++, y += (6 + k * 1.6) * u) {
    const spread = R * (1.3 + k * 0.12);
    for (let j = 0; j < 3; j++) {
      const w = spread * (0.2 + r() * 0.8), x = cx + (r() - 0.5) * spread * 1.4;
      refl.push(`<line x1="${f(x - w / 2)}" y1="${f(y)}" x2="${f(x + w / 2)}" y2="${f(y)}" stroke-opacity="${f(Math.max(0.05, 0.7 - k * 0.03) * (0.5 + r() * 0.5))}"/>`);
    }
  }
  const semi = `M ${f(cx - R)} ${f(y0)} A ${f(R)} ${f(R)} 0 0 1 ${f(cx + R)} ${f(y0)}`;
  return svg(W, H, `${rays.join('')}
    <path d="${semi}" fill="none" stroke="${LIGHT}" stroke-width="${f(1.2 * u)}"/>
    <line x1="0" y1="${f(y0)}" x2="${W}" y2="${f(y0)}" stroke="${LIGHT}" stroke-opacity=".7" stroke-width="${f(u)}"/>
    <g stroke="${LIGHT}" stroke-width="${f(1.1 * u)}">${refl.join('')}</g>`);
}

/** Orbit: tilted hairline orbits over a faint grid; one red moon. */
function orbit(W, H, tall) {
  const r = rng(41), u = Math.min(W, H) / 1080, cell = 64 * u;
  const cx = tall ? W / 2 : W * 0.5, cy = tall ? H * 0.58 : H * 0.52;
  const grid = [];
  for (let x = (W / 2) % cell; x < W; x += cell) grid.push(`<line x1="${f(x)}" y1="0" x2="${f(x)}" y2="${H}"/>`);
  for (let y = cy % cell; y < H; y += cell) grid.push(`<line x1="0" y1="${f(y)}" x2="${W}" y2="${f(y)}"/>`);
  const tilt = -18, rings = [], bodies = [];
  const base = Math.min(W, H) * 0.09;
  for (let i = 0; i < 7; i++) {
    const a = base * (1 + i * 0.62) * (tall ? 1.15 : 1.25), b = a * 0.38;
    rings.push(`<ellipse cx="0" cy="0" rx="${f(a)}" ry="${f(b)}" fill="none" stroke="${LIGHT}" stroke-opacity="${f(0.55 - i * 0.05)}" stroke-width="${f(0.9 * u)}" ${i % 3 === 2 ? `stroke-dasharray="${f(2 * u)} ${f(7 * u)}"` : ''}/>`);
    const t = r() * Math.PI * 2, px = Math.cos(t) * a, py = Math.sin(t) * b;
    const red = i === 4;
    bodies.push(`<circle cx="${f(px)}" cy="${f(py)}" r="${f((red ? 9 : 3 + r() * 4) * u)}" fill="${red ? RED : LIGHT}"/>`);
  }
  // the centre: a small eclipse mark in white line
  const c = base * 0.42;
  return svg(W, H, `<g stroke="${LIGHT}" stroke-opacity=".05" stroke-width="${f(u)}">${grid.join('')}</g>
    <g transform="translate(${f(cx)} ${f(cy)}) rotate(${tilt})">${rings.join('')}
      <circle r="${f(c * 1.35)}" fill="${INK}"/>
      <circle r="${f(c)}" fill="${LIGHT}"/>
      <circle cx="${f(c * 0.16)}" r="${f(c * 0.97)}" fill="${INK}"/>
      <circle r="${f(c)}" fill="none" stroke="${LIGHT}" stroke-opacity=".4" stroke-width="${f(0.8 * u)}" transform="rotate(${-tilt})"/>
      ${bodies.join('')}</g>`);
}

/** Phases: seven stippled moons, waning into a new moon with a red rim and waxing out of it. */
function phases(W, H, tall) {
  const r = rng(53), u = Math.min(W, H) / 1080;
  const n = 7, gap = tall ? H * 0.1 : W * 0.125, R = (tall ? H * 0.038 : W * 0.05);
  const ts = [-0.55, 0, 0.55, 1, 0.55, 0, -0.55];
  const out = [];
  for (let k = 0; k < n; k++) {
    const off = (k - (n - 1) / 2) * gap;
    const cx = tall ? W / 2 : W / 2 + off, cy = tall ? H * 0.56 + off * 0.9 : H / 2;
    out.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="none" stroke="${LIGHT}" stroke-opacity=".35" stroke-width="${f(0.9 * u)}"/>`);
    if (k === 3) {
      out.push(`<circle cx="${f(cx - R * 0.06)}" cy="${f(cy)}" r="${f(R)}" fill="${RED}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="${INK}"/>`);
      continue;
    }
    const t = ts[k], right = k > 3;
    for (let i = 0; i < R * R * 0.4; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.98;
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      const sx = right ? x : -x, edge = t * Math.sqrt(1 - y * y);
      if (sx < edge) continue;
      // softer near the terminator
      if (r() > Math.min(1, (sx - edge) * 2.2 + 0.15)) continue;
      out.push(`<circle cx="${f(cx + x * R)}" cy="${f(cy + y * R)}" r="${f((0.5 + r() * 0.8) * u)}" fill="${LIGHT}"/>`);
    }
  }
  return svg(W, H, out.join(''));
}

/** Faint white screentone in one corner, fading inward. */
function tone(W, H, corner, u) {
  const step = 14 * u, reach = Math.hypot(W, H) * 0.42, dots = [];
  for (let y = 0, row = 0; y <= H * 0.6; y += step * 0.9, row++) {
    for (let x = row % 2 ? step / 2 : 0; x <= W * 0.6; x += step) {
      const t = 1 - Math.hypot(x, y) / reach;
      if (t <= 0.05) continue;
      const cx = corner.endsWith('l') ? x : W - x, cy = corner.startsWith('b') ? H - y : y;
      dots.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(2.2 * u * t ** 1.4)}"/>`);
    }
  }
  return svg(W, H, `<g fill="${LIGHT}" fill-opacity=".08">${dots.join('')}</g>`);
}

const concepts = { eclipse, 'far-side': farSide, horizon, orbit, phases };
const corners = { eclipse: 'tr', horizon: 'tl', orbit: 'bl', 'far-side': null, phases: 'br' };

/** Full piece markup for one concept at W×H. */
export function wallpaper(d, W, H) {
  const draw = concepts[d.art];
  if (!draw) throw new Error(`Unknown wallpaper art "${d.art}". Use one of: ${Object.keys(concepts).join(', ')}`);
  const tall = H > W, u = Math.min(W, H) / 1080, corner = corners[d.art];
  return `
<div class="piece night" style="width:${W}px;height:${H}px">
  ${corner ? `<div class="layer" style="inset:0">${tone(W, H, corner, u)}</div>` : ''}
  <div class="layer" style="inset:0">${draw(W, H, tall)}</div>
</div>`;
}
