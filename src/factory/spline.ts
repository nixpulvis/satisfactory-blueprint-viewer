// The curves of belts, pipes and railways.
import type { Vec3 } from "../model/index.js";
import type { SplinePoint } from "./building-data.js";

const minus = (a: Vec3, b: Vec3) => a.map((v, i) => v - b[i]) as Vec3,
  length = (v: Vec3) => Math.hypot(...v);

/** The points of a curve of the game. */
export function curve(points: SplinePoint[]): Vec3[] {
  const out: Vec3[] = [];
  points.forEach((b, i) => {
    const a = points[i - 1];
    if (!a) return out.push(b.at);
    const chord = b.at.map((v, k) => v - a.at[k]),
      length = Math.hypot(...chord),
      // A straight part needs no points between its ends.
      bent = [a.leave, b.arrive].some((t) => {
        const n = Math.hypot(...t);
        return n > 1e-4 && length > 1e-4 && t.reduce((s, v, k) => s + v * chord[k], 0) / (n * length) < 0.9999;
      }),
      steps = bent ? Math.max(4, Math.min(24, Math.ceil(length * 2))) : 1;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps,
        [h0, h1, h2, h3] = [2 * t ** 3 - 3 * t ** 2 + 1, t ** 3 - 2 * t ** 2 + t, -2 * t ** 3 + 3 * t ** 2, t ** 3 - t ** 2];
      out.push([0, 1, 2].map((k) => h0 * a.at[k] + h1 * a.leave[k] + h2 * b.at[k] + h3 * b.arrive[k]) as Vec3);
    }
  });
  // Two points at one place give a part without a direction.
  return out.filter((p, i) => !i || Math.hypot(...p.map((v, k) => v - out[i - 1][k])) > 1e-3);
}

/** A quarter of a circle with a radius of 1 m: how long the directions at its two ends are in a curve of the game. */
const QUARTER = 1.657;

/** The curve of a belt along straight lines, with a round corner at each point between its ends. In the game, the smallest radius is 2 m. */
export function roundedSpline(corners: Vec3[], radius = 2): SplinePoint[] {
  const times = (v: Vec3, k: number) => v.map((n) => n * k) as Vec3,
    unit = (v: Vec3) => times(v, 1 / length(v)),
    spline: SplinePoint[] = [{ at: corners[0], arrive: [0, 0, 0], leave: [0, 0, 0] }],
    straightTo = (at: Vec3) => {
      const before = spline.at(-1)!,
        way = minus(at, before.at);
      if (length(way) < 0.01) return;
      before.leave = way;
      if (spline.length === 1) before.arrive = way;
      spline.push({ at, arrive: way, leave: way });
    };
  corners.slice(1, -1).forEach((corner, i) => {
    const before = minus(corner, corners[i]),
      after = minus(corners[i + 2], corner),
      into = unit(before),
      out = unit(after),
      // Two corners share the line between them.
      r = Math.min(radius, length(before) / (i > 0 ? 2 : 1), length(after) / (i < corners.length - 3 ? 2 : 1));
    straightTo(minus(corner, times(into, r)));
    const start = spline.at(-1)!;
    start.leave = times(into, r * QUARTER);
    if (spline.length === 1) start.arrive = start.leave;
    const way = times(out, r * QUARTER);
    spline.push({ at: minus(corner, times(out, -r)), arrive: way, leave: way });
  });
  straightTo(corners.at(-1)!);
  return spline;
}
