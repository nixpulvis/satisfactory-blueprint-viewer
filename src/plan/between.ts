// The way of a belt or a pipe between two openings, as the game finds it: it leaves each one straight, and all its turns are right angles if it can.
import type { Vec2, Vec3 } from "../model/index.js";

/** A place where a line starts or ends, with the direction out of its building. */
export interface Opening {
  at: Vec3;
  way: Vec3;
}
/** The space of a building on the ground, that the way goes around if it can. */
export interface Footprint {
  min: Vec2;
  max: Vec2;
}
/** A line, and how good it is: less is better. */
export interface Way {
  points: Vec3[];
  length: number;
  price: number;
}

/** In the game, no belt and no pipe is longer. */
export const LONGEST = 56;
/** In the game, a belt rises 35° at most. */
const STEEPEST = Math.tan((35 * Math.PI) / 180),
  /** A pipe goes straight up, if it would rise more than this. */
  STEEP_PIPE = 1,
  /** How far a belt stays away from the middle of a building's side, so that it does not stand in it. */
  CLEAR = 2,
  SAME = 0.01,
  /** The same for the cosine of an angle: it is less than 1°. */
  ALONG = 0.0001;

const plus = ([a, b]: Vec2, [c, d]: Vec2, k = 1): Vec2 => [a + c * k, b + d * k],
  minus = (a: Vec2, b: Vec2) => plus(a, b, -1),
  dot = ([a, b]: Vec2, [c, d]: Vec2) => a * c + b * d,
  cross = ([a, b]: Vec2, [c, d]: Vec2) => a * d - b * c,
  far = (a: Vec2, b: Vec2) => Math.hypot(...minus(a, b)),
  wayTo = (a: Vec2, b: Vec2): Vec2 => {
    const n = far(a, b);
    return [(b[0] - a[0]) / n, (b[1] - a[1]) / n];
  };

/** Only the ends and the corners. */
function corners(points: Vec2[]): Vec2[] {
  const all = points.filter((p, i) => !i || far(p, points[i - 1]) > SAME);
  return all.filter(
    (p, i) => !i || i === all.length - 1 || Math.abs(cross(wayTo(all[i - 1], p), wayTo(p, all[i + 1]))) > SAME || dot(wayTo(all[i - 1], p), wayTo(p, all[i + 1])) < 0,
  );
}

/** All ways on the ground that can be right, with the best one first if two are as good. */
function* waysOnGround(a: Vec2, u: Vec2, b: Vec2, v: Vec2, radius: number, around: Footprint[]): Generator<Vec2[]> {
  yield [a, b];
  const turn = cross(u, v);
  if (Math.abs(turn) > SAME) yield [a, plus(a, u, cross(minus(b, a), v) / turn), b];
  const side: Vec2 = [-u[1], u[0]],
    /** The places right before and right behind each building, along a direction. */
    past = (from: Vec2, way: Vec2) =>
      around.flatMap(({ min, max }) => {
        const edges = [min, max, [min[0], max[1]] as Vec2, [max[0], min[1]] as Vec2].map((p) => dot(minus(p, from), way));
        return [Math.min(...edges) - CLEAR, Math.max(...edges) + CLEAR];
      }),
    /** How far to go before the first turn, and after the last one. */
    steps = (from: Vec2, way: Vec2, to: Vec2) => {
      const ahead = dot(minus(to, from), way);
      return [ahead / 2, radius, ahead, ahead - radius, ahead + radius, ...past(from, way)].filter((n) => n >= radius - SAME && n < Infinity);
    },
    // Between the two, or past a building.
    lanes = [dot(minus(b, a), side) / 2, ...past(a, side)];
  for (const t of steps(a, u, b))
    for (const s of steps(b, v, a)) {
      const from = plus(a, u, t),
        to = plus(b, v, s),
        on = minus(to, from);
      yield [a, from, to, b];
      yield [a, from, plus(from, u, dot(on, u)), to, b];
      yield [a, from, plus(from, side, dot(on, side)), to, b];
      for (const lane of lanes) {
        const first = plus(from, side, lane);
        yield [a, from, first, plus(first, u, dot(on, u)), to, b];
      }
    }
}

/** The ways with their heights: all of the rise is on one straight part, because a belt does not turn and rise at the same time. */
function rising(points: Vec2[], from: number, to: number, pipe: boolean, radius: number): Vec3[] | undefined {
  const rise = to - from,
    level = points.map(([x, z], i): Vec3 => [x, i ? to : from, z]);
  if (Math.abs(rise) < SAME) return level;
  // Two round corners share the line between them.
  const parts = points
      .slice(1)
      .map((q, i) => {
        const p = points[i],
          before = i ? 2 * radius : radius,
          after = i < points.length - 2 ? 2 * radius : radius;
        return { i, p, q, before, after, room: far(p, q) - before - after };
      })
      .sort((a, b) => b.room - a.room),
    [{ i, p, q, before, room }] = parts;
  if (room < 0) return;
  const way = wayTo(p, q),
    at = (n: number, y: number): Vec3 => {
      const [x, z] = plus(p, way, n);
      return [x, y, z];
    },
    up = pipe && Math.abs(rise) > STEEP_PIPE * room && Math.abs(rise) >= 2 * radius,
    middle = before + room / 2;
  if (!up && (room < SAME || (!pipe && Math.abs(rise) > STEEPEST * room))) return;
  const slope = up ? [at(middle, from), at(middle, to)] : [at(before, from), at(before + room, to)];
  return [...points.slice(0, i + 1).map(([x, z]): Vec3 => [x, from, z]), ...slope, ...points.slice(i + 1).map(([x, z]): Vec3 => [x, to, z])];
}

/** If a line comes back to itself. A belt is 2 m wide. */
function meetsItself(points: Vec2[]): boolean {
  const parts = points.slice(1).map((q, i) => [points[i], q]),
    space = ([p, q]: Vec2[], k: 0 | 1) => [Math.min(p[k], q[k]), Math.max(p[k], q[k])];
  return parts.some((a, i) =>
    parts.slice(i + 2).some((b) => ([0, 1] as const).every((k) => space(a, k)[0] < space(b, k)[1] + 2 - SAME && space(b, k)[0] < space(a, k)[1] + 2 - SAME)),
  );
}

/** How much of a way is in the buildings or right beside them, in meters. If it goes through one, that is endless. */
function inside(points: Vec2[], around: Footprint[]): number {
  const STEP = 0.5,
    ends = [points[0], points.at(-1)!],
    isIn = ([x, z]: Vec2, wider: number) => around.some(({ min, max }) => x > min[0] - wider && x < max[0] + wider && z > min[1] - wider && z < max[1] + wider);
  let sum = 0;
  points.slice(1).forEach((q, i) => {
    const p = points[i],
      n = Math.ceil(far(p, q) / STEP);
    for (let k = 0; k < n; k++) {
      const at = plus(p, minus(q, p), (k + 0.5) / n);
      // The openings are a little inside of a machine.
      if (isIn(at, 0) && ends.every((end) => far(at, end) > 4)) sum = Infinity;
      else if (isIn(at, 1)) sum += STEP;
    }
  });
  return sum;
}

/** The best way from one opening to another. If there is none, it says why. */
export function wayBetween(
  from: Opening,
  to: Opening,
  { pipe, radius = 2, around = [] }: { pipe: boolean; radius?: number; around?: Footprint[] },
): Way | "no room" | "too steep" | "too long" {
  const flat = ([x, , z]: Vec3): Vec2 => [x, z],
    [a, b, u, v] = [from.at, to.at, from.way, to.way].map(flat);
  // An opening that looks up or down has no direction on the ground.
  if ([u, v].some((w) => Math.abs(Math.hypot(...w) - 1) > SAME)) return "no room";
  let best: Way | undefined,
    problem: "no room" | "too steep" | "too long" = "no room";
  for (const points of waysOnGround(a, u, b, v, radius, around)) {
    const line = corners(points),
      ways = line.slice(1).map((q, i) => wayTo(line[i], q)),
      last = ways.length - 1;
    if (last < 0 || dot(ways[0], u) < 1 - ALONG || dot(ways[last], v) > ALONG - 1) continue;
    const turns = ways.slice(1).map((way, i) => dot(ways[i], way)),
      lengths = ways.map((_, i) => far(line[i], line[i + 1]));
    if (turns.some((turn) => turn < -SAME)) continue;
    if (lengths.some((n, i) => n < (i ? radius : 0) + (i < last ? radius : 0) - SAME)) continue;
    const beside = inside(line, around);
    if (meetsItself(line) || beside === Infinity) continue;
    const all = rising(line, from.at[1], to.at[1], pipe, radius);
    if (!all) {
      problem = "too steep";
      continue;
    }
    const length = all.slice(1).reduce((sum, p, i) => sum + Math.hypot(...p.map((n, k) => n - all[i][k])), 0);
    if (length > LONGEST + SAME) {
      if (problem === "no room") problem = "too long";
      continue;
    }
    // Around a building is better than through it, a right angle is better than another one, and less corners are better than more.
    const price = length + 8 * turns.length + 10 * turns.filter((turn) => turn > SAME).length + 50 * beside;
    if (!best || price < best.price - SAME) best = { points: all, length, price };
  }
  return best ?? problem;
}
