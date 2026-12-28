// The DroneSwarm controller (github.com/davd-snchz/DroneSwarm, DroneController) in 2D.
// Same rules and same defaults as the C++: each drone owns the samples it is closest to,
// steps towards their centroid, and never leaves its own cell shrunk by half of R_SAFE.
// All drones share one process here, so there is no network between them.

export type Pt = { x: number; y: number };
export type Drone = Pt & { id: number; vx: number; vy: number; /** Metres left to where it is heading. */ far: number; down?: number };

export const TICK = 0.05; // s, 20 Hz
export const TIMEOUT = 0.5; // s without news before a neighbour stops counting
export const MAX_DRONES = 40; // what fits in a 10 m hand
const ALPHA = 0.5;
const V_MAX = 1.5; // m/s
const R_SAFE = 0.3; // m
const SPACING = 0.12; // m between samples (the C++ uses 0.02; this is enough to draw)
const SCALE = 10; // m, width of the simulated camera image

// MediaPipe landmarks, from swarm_client/hand.py.
const OPEN = [
  [.50, .85], [.42, .80], [.36, .72], [.32, .64], [.29, .57], [.44, .58], [.42, .46], [.41, .38], [.40, .31],
  [.50, .56], [.50, .43], [.50, .34], [.50, .26], [.56, .58], [.57, .46], [.58, .38], [.58, .31],
  [.61, .62], [.63, .53], [.64, .47], [.65, .41],
];
const CLOSED = [
  [.50, .85], [.42, .80], [.39, .73], [.42, .68], [.47, .70], [.44, .58], [.44, .52], [.44, .60], [.45, .66],
  [.50, .56], [.50, .50], [.50, .58], [.50, .65], [.56, .58], [.56, .52], [.56, .60], [.56, .66],
  [.61, .62], [.62, .57], [.61, .63], [.60, .68],
];

/** How far each finger is folded, thumb to little finger. 0 open, 1 closed. */
export const poses = {
  open: [0, 0, 0, 0, 0],
  fist: [1, 1, 1, 1, 1],
  two: [1, 0, 0, 1, 1],
  point: [1, 0, 1, 1, 1],
} as const;
export type Pose = keyof typeof poses;

/** Landmarks in metres, centred on the hand, y down. */
export function landmarks(folded: readonly number[]): Pt[] {
  return OPEN.map(([x, y], i) => {
    const k = i === 0 ? 0 : folded[Math.floor((i - 1) / 4)];
    return { x: (x + (CLOSED[i][0] - x) * k - 0.48) * SCALE, y: (y + (CLOSED[i][1] - y) * k - 0.555) * SCALE };
  });
}

/** The samples the swarm has to cover: finger bones plus a filled palm. */
export function domain(hand: Pt[]): Pt[] {
  const out: Pt[] = [];
  for (let finger = 0; finger < 5; finger++) {
    for (let j = 1; j < 4; j++) {
      const a = hand[finger * 4 + j], b = hand[finger * 4 + j + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / SPACING));
      for (let i = 0; i < n; i++) out.push({ x: a.x + ((b.x - a.x) * (i + 0.5)) / n, y: a.y + ((b.y - a.y) * (i + 0.5)) / n });
    }
  }
  const w = hand[0], rim = [1, 5, 9, 13, 17].map((i) => ({ x: hand[i].x - w.x, y: hand[i].y - w.y }));
  const xs = rim.map((p) => p.x), ys = rim.map((p) => p.y);
  for (let y = Math.floor(Math.min(...ys) / SPACING); y * SPACING <= 0; y++) {
    for (let x = Math.floor(Math.min(...xs) / SPACING); x * SPACING <= Math.max(...xs); x++) {
      const p = { x: x * SPACING, y: y * SPACING };
      for (let k = 0; k < 4; k++) {
        const b = rim[k], c = rim[k + 1], det = b.x * c.y - c.x * b.y;
        const wb = (p.x * c.y - c.x * p.y) / det, wc = (b.x * p.y - p.x * b.y) / det;
        if (wb >= -1e-9 && wc >= -1e-9 && wb + wc <= 1 + 1e-9) { out.push({ x: p.x + w.x, y: p.y + w.y }); break; }
      }
    }
  }
  return out;
}

export class Swarm {
  drones: Drone[] = [];
  samples: Pt[] = [];
  /** Which drone owns each sample, by index in `drones`. */
  owner: number[] = [];
  private nextId = 0;

  constructor(n: number) { for (let i = 0; i < n; i++) this.add(); }

  get flying() { return this.drones.filter((d) => d.down === undefined); }

  /** Without a position, the drone starts on rings of 16 around the hand, like the original. */
  add(at?: Pt) {
    if (this.flying.length >= MAX_DRONES) return false;
    const id = this.nextId++, slot = id % 16, r = 5 + 1.5 * (Math.floor(id / 16) % 3), a = (2 * Math.PI * slot) / 16;
    const golden = id * 2.39996; // 5 cm of symmetry breaking: two drones never start on the same spot
    const p = at ?? { x: r * Math.cos(a), y: r * Math.sin(a) };
    this.drones.push({ id, x: p.x + 0.05 * Math.cos(golden), y: p.y + 0.05 * Math.sin(golden), vx: 0, vy: 0, far: Infinity });
    this.assign();
    return true;
  }

  /** The drone goes silent. The others only find out when it times out. */
  drop(d: Drone) { if (d.down === undefined && this.flying.length > 1) d.down = 0; }

  nearest(p: Pt, within: number) {
    let best: Drone | null = null, bd = within;
    for (const d of this.flying) { const k = Math.hypot(d.x - p.x, d.y - p.y); if (k < bd) { bd = k; best = d; } }
    return best;
  }

  /** Distance between the two closest drones in the air. */
  closest() {
    const f = this.flying; let m = Infinity;
    for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) m = Math.min(m, Math.hypot(f[i].x - f[j].x, f[i].y - f[j].y));
    return m;
  }

  private assign() {
    this.owner = this.samples.map((s) => {
      let o = 0, best = Infinity;
      this.drones.forEach((d, i) => { const k = (d.x - s.x) ** 2 + (d.y - s.y) ** 2; if (k < best) { best = k; o = i; } });
      return o;
    });
  }

  tick() {
    // A silent drone still counts, coasting at its last speed, until the timeout.
    for (const d of this.drones) if (d.down !== undefined) { d.down += TICK; d.x += d.vx * TICK; d.y += d.vy * TICK; }
    this.drones = this.drones.filter((d) => d.down === undefined || d.down <= TIMEOUT);
    if (!this.samples.length) return;
    this.assign();
    const sum = this.drones.map(() => ({ x: 0, y: 0, n: 0 }));
    this.owner.forEach((o, i) => { const c = sum[o]; c.x += this.samples[i].x; c.y += this.samples[i].y; c.n++; });

    const steps = this.drones.map((d, i) => {
      if (d.down !== undefined) return null;
      let goal: Pt;
      if (sum[i].n) goal = { x: sum[i].x / sum[i].n, y: sum[i].y / sum[i].n };
      else goal = this.samples.reduce((a, b) => (Math.hypot(b.x - d.x, b.y - d.y) < Math.hypot(a.x - d.x, a.y - d.y) ? b : a));
      d.far = Math.hypot(goal.x - d.x, goal.y - d.y);
      let sx = (goal.x - d.x) * ALPHA, sy = (goal.y - d.y) * ALPHA;
      const len = Math.hypot(sx, sy), max = V_MAX * TICK;
      if (len > max) { sx *= max / len; sy *= max / len; }
      return this.safe(d, sx, sy);
    });
    steps.forEach((s, i) => {
      if (!s) return;
      const d = this.drones[i];
      d.x += s.x; d.y += s.y; d.vx = s.x / TICK; d.vy = s.y / TICK;
    });
  }

  /** Slide along the neighbours' planes, then cut what is still outside the cell. */
  private safe(d: Drone, x: number, y: number): Pt {
    const planes = this.drones.filter((o) => o !== d).map((o) => {
      const dx = o.x - d.x, dy = o.y - d.y, k = Math.hypot(dx, dy) || 1e-9;
      return { nx: dx / k, ny: dy / k, limit: Math.max(0, (k - R_SAFE) / 2) };
    });
    for (let pass = 0; pass < 3; pass++) for (const p of planes) {
      const over = x * p.nx + y * p.ny - p.limit;
      if (over > 0) { x -= p.nx * over; y -= p.ny * over; }
    }
    let k = 1;
    for (const p of planes) { const along = x * p.nx + y * p.ny; if (along > p.limit) k = Math.min(k, p.limit / along); }
    return { x: x * k, y: y * k };
  }
}
