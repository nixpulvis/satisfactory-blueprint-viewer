// A line from one place to another: a belt with its lifts, or a pipe.
import type { BeltStyle, Model, PipeStyle } from "./model.js";
import { floorHole, liftHead } from "./parts.js";
import { smooth, groupAt, type Group, type Vec2, type Vec3 } from "./shapes.js";
import { beltJoint, portsAt } from "./splitter.js";

/** Two points or two lines that are closer than this are the same. */
const SAME = 0.05;

/** Reduce a path to its ends, its corners and its lifts. Each part of the path must follow the x, y or z axis. */
export function cornersOf(path: Vec3[]): Vec3[] {
  const l = path.filter((p, i) => !i || p.some((v, k) => Math.abs(v - path[i - 1][k]) > SAME));
  return l.filter((p, i) => !i || i === l.length - 1 || [0, 1, 2].filter((k) => Math.abs(l[i - 1][k] - p[k]) < 0.01 && Math.abs(l[i + 1][k] - p[k]) < 0.01).length < 2);
}

/** The parts of a belt: those that are level, and the lifts between them. */
export interface BeltParts {
  level: Vec3[][];
  /** along is the direction of the belt that comes to the lift, or that leaves it. */
  lifts: {
    x: number;
    z: number;
    from: number;
    to: number;
    along: "x" | "z";
    /** The directions out of the two ends of the lift, to the belts there. If the line starts or ends with the lift, it goes straight on. */
    ways: [from: Vec2, to: Vec2];
  }[];
}
const wayTo = (a: Vec3, b: Vec3): Vec2 => {
    const [x, z] = [b[0] - a[0], b[2] - a[2]],
      n = Math.hypot(x, z) || 1;
    return [x / n, z / n];
  },
  back = ([x, z]: Vec2 = [0, 1]): Vec2 => [-x, -z];
/** Split the points of a belt into level parts and lifts. Each part that goes straight up or down becomes a lift. */
export function beltParts(points: Vec3[]): BeltParts {
  const path = cornersOf(points),
    level: Vec3[][] = [[path[0]]],
    lifts: BeltParts["lifts"] = [];
  path.slice(1).forEach((q, i) => {
    const p = path[i];
    if (q[0] === p[0] && q[2] === p[2] && Math.abs(q[1] - p[1]) > 0.3) {
      // The sides of a lift stand beside the belt that comes to it, or the one that leaves it.
      const [a, b] = i ? [path[i - 1], p] : [q, path[i + 2] ?? q];
      const before = i ? wayTo(p, path[i - 1]) : undefined,
        after = path[i + 2] && wayTo(q, path[i + 2]);
      lifts.push({
        x: p[0],
        z: p[2],
        from: p[1],
        to: q[1],
        along: Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]) ? "x" : "z",
        ways: [before ?? back(after), after ?? back(before)],
      });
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
  for (const { x, z, from, to, along, ways } of lifts) {
    model.lift(groupAt(group, { at: [x, 0, z], turns: along === "x" ? 1 : 0 }), {
      at: [0, 0],
      bottom: Math.min(from, to) - 0.1,
      top: Math.max(from, to) - 0.1,
      down: from > to,
      ...style,
    });
    // The points are on the top of the belt, 0.1 m above the place where it joins.
    [from, to].forEach((y, i) => liftHead(group, { at: [x, y - 0.1, z], way: ways[i], end: y === Math.max(from, to) ? "top" : "bottom", mark: style.mark }));
  }
}

/** Lines that split or merge, such as the feeds of a `Stack`. */
export interface Branches extends Pick<PipeStyle, "arrows"> {
  pipe: boolean;
  /** The lines come together, as those of an output do. Otherwise they split. */
  merges: boolean;
  parts: { path: Vec3[]; share: number }[];
  joints: Vec3[];
  /** The middle of each hole that a pipe needs in a floor. */
  holes?: { at: Vec3; thickness: number }[];
  /** The style of a belt or a pipe from its share of all that flows. */
  style?: (share: number) => BeltStyle;
}
/** Draw lines that split or come together, with a splitter, a merger or a junction where they meet. */
export function branches(model: Model, group: Group, { pipe, merges, parts, joints, holes = [], arrows, style }: Branches) {
  for (const hole of holes) floorHole(group, { ...hole, joins: "pipe" });
  // The model finds the junctions of pipes.
  if (pipe) return model.pipes(group, parts.map((p) => p.path), { arrows, mark: (i) => style?.(parts[i].share).mark ?? 1 }); // prettier-ignore
  for (const { path, share } of parts) beltLine(model, group, path, style?.(share));
  for (const at of joints) beltJoint(group, { at: [at[0], at[1] - 1.1, at[2]], ports: portsAt(at, parts, { merges }) });
}
