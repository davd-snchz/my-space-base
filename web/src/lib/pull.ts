// How a star is pulled from its place, pushes the others and springs back.
// Techie's own rules, from src/rules/galaxy-pull.ts in davd-snchz/techie. Pixels and seconds.
export type Spot = { x: number; y: number };
/** How far a star is from its place, and how fast it goes. One at rest has none. */
export type Pull = Spot & { vx: number; vy: number };
export type Tied = { home: Spot; reach: number; pull: Pull | null };

/** The most a star can be pulled away. */
export const THREAD = 190;

const IN_HAND = { pull: 900, drag: 55 }, ON_THREAD = { pull: 130, drag: 16.5 };
const STEP = 1 / 240, LONGEST = 0.05;
/** Up to this part of the thread a star is where the hand is. From there on, it resists. */
const SLACK = 0.7;
/** Two touch before the ends of their points do, which are thin. */
const BODY = 0.8;
/** Slower than the first, a star only pushes the others aside. From there to the second, it hits harder. */
const HITS = { from: 250, to: 900 };
const none = (): Pull => ({ x: 0, y: 0, vx: 0, vy: 0 });

/** Moves every star that is out of its place. `held` is the one in the hand, and where the hand takes it. */
export function swing(stars: Tied[], held: { star: Tied; to: Spot } | null, seconds: number, longest = THREAD) {
  if (held) held.star.pull ??= none();
  if (!stars.some((s) => s.pull)) return;
  const goal = held && within(held.to, longest);
  const passed = Math.min(seconds, LONGEST), steps = Math.ceil(passed / STEP), dt = passed / steps;
  for (let i = 0; i < steps; i++) {
    for (const s of stars) if (s.pull) move(s.pull, s === held?.star ? goal : null, dt);
    for (const a of stars) if (a.pull) for (const b of stars) if (a !== b) hit(a, a.pull, b, held?.star);
    for (const s of stars) if (s.pull) stop(s.pull, longest);
  }
  for (const s of stars) {
    if (s.pull && s !== held?.star && Math.hypot(s.pull.x, s.pull.y) < 0.3 && Math.hypot(s.pull.vx, s.pull.vy) < 3) s.pull = null;
  }
}

function move(p: Pull, goal: Spot | null, dt: number) {
  const { pull, drag } = goal ? IN_HAND : ON_THREAD, to = goal ?? { x: 0, y: 0 };
  p.vx += ((to.x - p.x) * pull - p.vx * drag) * dt;
  p.vy += ((to.y - p.y) * pull - p.vy * drag) * dt;
  p.x += p.vx * dt; p.y += p.vy * dt;
}

function hit(a: Tied, from: Pull, b: Tied, held?: Tied) {
  const touch = (a.reach + b.reach) * BODY;
  const x = b.home.x + (b.pull?.x ?? 0) - a.home.x - from.x, y = b.home.y + (b.pull?.y ?? 0) - a.home.y - from.y;
  if (Math.abs(x) >= touch || Math.abs(y) >= touch) return;
  const bx = b.home.x - a.home.x, by = b.home.y - a.home.y;
  // On the way back, two that have changed sides would stop each other, so they pass through.
  if (!held && x * bx + y * by <= 0) return;
  // Two places can be closer than what their stars reach: those only touch when closer than at rest.
  const room = Math.min(touch, Math.hypot(bx, by) * 0.9), apart = Math.hypot(x, y) || 0.01;
  if (apart >= room) return;
  const way = { x: x / apart, y: y / apart }, to = (b.pull ??= none());
  // The one in the hand does not give way. Between the others, the large ones move less.
  const mine = a === held ? 0 : 1 / a.reach, its = b === held ? 0 : 1 / b.reach, both = mine + its;
  const push = (room - apart) / both;
  from.x -= way.x * push * mine; from.y -= way.y * push * mine;
  to.x += way.x * push * its; to.y += way.y * push * its;
  const closing = (from.vx - to.vx) * way.x + (from.vy - to.vy) * way.y;
  if (closing <= 0) return;
  const hard = Math.min(1, Math.max(0, (closing - HITS.from) / (HITS.to - HITS.from)));
  const force = (closing * (0.2 + 2.2 * hard)) / both;
  from.vx -= way.x * force * mine; from.vy -= way.y * force * mine;
  to.vx += way.x * force * its; to.vy += way.y * force * its;
}

/** At the end of its thread, a star keeps only the speed that does not stretch it more. */
function stop(p: Pull, longest: number) {
  const far = Math.hypot(p.x, p.y);
  if (far <= longest) return;
  const x = p.x / far, y = p.y / far, out = Math.max(0, p.vx * x + p.vy * y);
  p.x = x * longest; p.y = y * longest; p.vx -= x * out; p.vy -= y * out;
}

/** The hand can go as far as it wants, and the star follows it less and less. */
function within(to: Spot, longest: number): Spot {
  const far = Math.hypot(to.x, to.y), free = longest * SLACK;
  if (far <= free) return to;
  const left = longest - free, k = (free + left * (1 - Math.exp(-(far - free) / left))) / far;
  return { x: to.x * k, y: to.y * k };
}
