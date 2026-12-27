// A line from one place to another: a belt with its lifts, or a pipe.
import type { BeltStyle, Model, PipeStyle } from "./model.js";
import { splitter } from "./parts.js";
import { smooth, turned, type Group, type Vec3 } from "./shapes.js";

/** Two points or two lines that are closer than this are the same. */
const SAME = 0.05;

/** Only the ends, the corners and the lifts of a path whose parts go along x, y or z. */
export function cornersOf(path: Vec3[]): Vec3[] {
  const l = path.filter((p, i) => !i || p.some((v, k) => Math.abs(v - path[i - 1][k]) > SAME));
  return l.filter((p, i) => !i || i === l.length - 1 || [0, 1, 2].filter((k) => Math.abs(l[i - 1][k] - p[k]) < 0.01 && Math.abs(l[i + 1][k] - p[k]) < 0.01).length < 2);
}

/** The parts of a belt: those that are level, and the lifts between them. */
export interface BeltParts {
  level: Vec3[][];
  /** along is the direction of the belt that comes to the lift, or that leaves it. */
  lifts: { x: number; z: number; from: number; to: number; along: "x" | "z" }[];
}
/** The parts of a belt from all its points. Where it goes straight up or down, there is a lift. */
export function beltParts(points: Vec3[]): BeltParts {
  const path = cornersOf(points),
    level: Vec3[][] = [[path[0]]],
    lifts: BeltParts["lifts"] = [];
  path.slice(1).forEach((q, i) => {
    const p = path[i];
    if (q[0] === p[0] && q[2] === p[2] && Math.abs(q[1] - p[1]) > 0.3) {
      // The sides of a lift stand beside the belt that comes to it, or the one that leaves it.
      const [a, b] = i ? [path[i - 1], p] : [q, path[i + 2] ?? q];
      lifts.push({ x: p[0], z: p[2], from: p[1], to: q[1], along: Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]) ? "x" : "z" });
      level.push([q]);
    } else level.at(-1)!.push(q);
  });
  return { level: level.filter((l) => l.length > 1), lifts };
}

/** Draw a belt with its lifts. The points are on the top of the belt. */
export function beltLine(model: Model, group: Group, points: Vec3[], style: BeltStyle = {}) {
  const { level, lifts } = beltParts(points);
  for (const part of level)
    model.belt(
      group,
      smooth(part.map(([x, , z]) => [x, z])).map(([x, z]) => [x, part[0][1], z]),
      style,
    );
  for (const { x, z, from, to, along } of lifts)
    model.lift(turned(group, { at: [x, 0, z], turns: along === "x" ? 1 : 0 }), { at: [0, 0], bottom: Math.min(from, to) - 0.5, top: Math.max(from, to) + 0.5, ...style });
}

/** Lines that split or come together, as the feeds of a Stack do. */
export interface Branches extends PipeStyle {
  pipe: boolean;
  parts: { path: Vec3[]; share: number }[];
  joints: Vec3[];
  /** The style of a belt from its share of all that flows. */
  style?: (share: number) => BeltStyle;
}
/** Draw lines that split or come together, with a splitter or a junction where they meet. */
export function branches(model: Model, group: Group, { pipe, parts, joints, arrows, style }: Branches) {
  // The model finds the junctions of pipes.
  if (pipe) return model.pipes(group, parts.map((p) => p.path), { arrows }); // prettier-ignore
  for (const { path, share } of parts) beltLine(model, group, path, style?.(share));
  for (const [x, y, z] of joints) splitter(group, { at: [x, y - 1.1, z] });
}
