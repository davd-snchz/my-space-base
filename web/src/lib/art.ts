// Deterministic SVG generators for the illustration language and textures.
// Colours come in as CSS variables so the art follows tokens.json.

function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}
const f = (n: number) => +n.toFixed(2);

/** Manga screentone fading from one corner toward the content. */
export function screentone(w: number, h: number, corner: 'bl' | 'br' | 'tl' | 'tr' = 'bl', step = 12, dotMax = 2) {
  const dots: string[] = [];
  const reach = Math.hypot(w, h) * 0.62;
  for (let y = 0, row = 0; y <= h; y += step * 0.9, row++) {
    for (let x = row % 2 ? step / 2 : 0; x <= w; x += step) {
      const cx = corner.endsWith('l') ? x : w - x;
      const cy = corner.startsWith('b') ? h - y : y;
      const t = 1 - Math.hypot(x, y) / reach;
      if (t <= 0.04) continue;
      dots.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(dotMax * t ** 1.4)}"/>`);
    }
  }
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><g fill="var(--color-ink)">${dots.join('')}</g></svg>`;
}

/** Rays: emitted light. The sun, own work, highlights. */
export function rays(size = 120, count = 64, inner = 0.3, red = 0) {
  const c = size / 2, lines: string[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const r2 = c * (0.82 + (i % 3) * 0.06);
    const stroke = red && i >= count * 0.36 && i < count * 0.36 + red ? 'var(--color-eclipse)' : 'var(--color-ink)';
    lines.push(`<line x1="${f(c + Math.cos(a) * c * inner * 1.25)}" y1="${f(c + Math.sin(a) * c * inner * 1.25)}" x2="${f(c + Math.cos(a) * r2)}" y2="${f(c + Math.sin(a) * r2)}" stroke="${stroke}"/>`);
  }
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><g stroke-width="0.7">${lines.join('')}</g><circle cx="${c}" cy="${c}" r="${f(c * inner)}" fill="var(--color-ink)"/></svg>`;
}

/** Stipple: reflected light. The moon, borrowed, after dark. */
export function stipple(size = 120, n = 420, seed = 7, color = 'var(--color-ink)', redShare = 0) {
  const r = rng(seed), c = size / 2, dots: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * c * 0.92;
    const x = c + Math.cos(a) * d, y = c + Math.sin(a) * d;
    // darker toward the lower-left limb, like a moon lit from the upper right
    const lit = (x - y) / size + 0.5;
    if (r() > 0.25 + lit * 0.9) continue;
    const red = redShare && x < c && y > c * 0.9 && r() < redShare;
    dots.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.35 + r() * 0.55)}" fill="${red ? 'var(--color-eclipse)' : color}"/>`);
  }
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">${dots.join('')}</svg>`;
}

/** Hatching: structure, depth, systems drawn by hand. */
export function hatching(size = 120, gap = 5) {
  const c = size / 2, lines: string[] = [];
  for (let k = -size; k < size * 2; k += gap) lines.push(`<line x1="${k}" y1="${size}" x2="${k + size}" y2="0"/>`);
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><defs><clipPath id="h${size}"><circle cx="${c}" cy="${c}" r="${c - 2}"/></clipPath></defs><g clip-path="url(#h${size})" stroke="var(--color-ink)" stroke-width="0.8">${lines.join('')}</g><circle cx="${c}" cy="${c}" r="${c - 2}" fill="none" stroke="var(--color-ink)"/></svg>`;
}

/** Grid: the interface as ornament. */
export function grid(size = 120, cell = 15) {
  const l: string[] = [];
  for (let i = cell; i < size; i += cell) l.push(`<line x1="${i}" y1="0" x2="${i}" y2="${size}"/><line x1="0" y1="${i}" x2="${size}" y2="${i}"/>`);
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><g stroke="var(--color-line)">${l.join('')}</g><rect x="0.5" y="0.5" width="${size - 1}" height="${size - 1}" fill="none" stroke="var(--color-ink)"/></svg>`;
}

/** Shards under section titles: <= 7 pieces, one may be red. */
export function shards(w = 360, h = 140, seed = 3, count = 6, redIndex = 3) {
  const r = rng(seed), out: string[] = [];
  for (let i = 0; i < Math.min(count, 7); i++) {
    const x = r() * w * 0.8, y = 10 + r() * (h - 20), len = 60 + r() * 140, ang = -0.35 + r() * 0.5, thick = 0.6 + r() * 4;
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    const nx = -Math.sin(ang) * thick, ny = Math.cos(ang) * thick;
    const red = i === redIndex;
    out.push(
      red
        ? `<polygon points="${f(x)},${f(y)} ${f(x2)},${f(y2)} ${f(x2 - nx * 0.2)},${f(y2 - ny * 0.2)} ${f(x + nx * 1.6)},${f(y + ny * 1.6)}" fill="var(--color-eclipse)"/>`
        : `<polyline points="${f(x)},${f(y)} ${f(x2)},${f(y2)} ${f(x2 - nx * 3)},${f(y2 - ny * 3 + 2)}" fill="none" stroke="var(--color-ink)" stroke-width="0.7"/>`,
    );
  }
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${out.join('')}</svg>`;
}

/** Faint ink strokes behind hero art. Max one red stroke. */
export function ink(w = 520, h = 360, seed = 11, red = true) {
  const r = rng(seed), p: string[] = [];
  for (let i = 0; i < 9; i++) {
    const x0 = r() * w, y0 = r() * h, x3 = r() * w, y3 = r() * h;
    const d = `M${f(x0)} ${f(y0)} C ${f(r() * w)} ${f(r() * h)}, ${f(r() * w)} ${f(r() * h)}, ${f(x3)} ${f(y3)}`;
    const isRed = red && i === 4;
    p.push(`<path d="${d}" fill="none" stroke="${isRed ? 'var(--color-eclipse)' : 'var(--color-ink)'}" stroke-width="${f(isRed ? 1.4 : 0.6 + r() * 1.6)}" stroke-linecap="round"/>`);
  }
  for (let i = 0; i < 14; i++) p.push(`<circle cx="${f(r() * w)}" cy="${f(r() * h)}" r="${f(0.6 + r() * 1.8)}" fill="var(--color-ink)"/>`);
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${p.join('')}</svg>`;
}

/** Hero eclipse: long rays around a dark disk sliding over the sun, red escaping rim. */
export function heroEclipse(size = 560) {
  const c = size / 2, R = size * 0.3, n = 150, lines: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r1 = R * (1.12 + (i % 2) * 0.05), r2 = c * (0.86 + ((i * 7) % 5) * 0.028);
    // the red arc of rays sits on the escaping (left) side
    const red = a > Math.PI * 0.72 && a < Math.PI * 1.28 && i % 2 === 0;
    // data-* lets the hero script (scripts/orbit.ts) lean the disk toward the cursor
    lines.push(`<line data-ray="${f(a)}" data-r1="${f(r1)}" data-r2="${f(r2)}" data-even="${i % 2 ? 0 : 1}" x1="${f(c + Math.cos(a) * r1)}" y1="${f(c + Math.sin(a) * r1)}" x2="${f(c + Math.cos(a) * r2)}" y2="${f(c + Math.sin(a) * r2)}" stroke="${red ? 'var(--color-eclipse)' : 'var(--color-ink)'}" stroke-width="${red ? 0.9 : 0.6}"/>`);
  }
  const sx = c - R * 0.18;
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true" data-eclipse="${size}">${lines.join('')}
    <circle cx="${f(sx)}" cy="${c}" r="${f(R)}" fill="var(--color-paper)" stroke="var(--color-ink)" stroke-width="1"/>
    <path data-rim d="M ${f(sx - R * 0.42)} ${f(c - R * 0.907)} A ${f(R)} ${f(R)} 0 0 0 ${f(sx - R * 0.42)} ${f(c + R * 0.907)}" fill="none" stroke="var(--color-eclipse)" stroke-width="3" stroke-linecap="round"/>
    <circle data-disk cx="${f(c + R * 0.12)}" cy="${c}" r="${f(R * 0.96)}" fill="var(--color-ink)"/>
  </svg>`;
}

/** Paper grain as a data URI (feTurbulence). Opacity comes from tokens. */
export const grainURI =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .4 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`,
  );
