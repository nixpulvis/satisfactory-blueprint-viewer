// Finds belts, lifts, splitters and pipes that nobody can build, because one stands in another one.
import { placed, type BuildingData } from "./building-data.js";
import type { Vec3 } from "../model/index.js";

/** Lines in world coordinates. The points of a belt are on its top, and those of a pipe are in its middle. The place of a splitter or a merger is 1 m above its foot. */
export interface Lines {
  belts?: Vec3[][];
  pipes?: Vec3[][];
  splitters?: Vec3[];
  /** Where pipes meet. Without these, they can meet where one ends. */
  junctions?: Vec3[];
}
/** A place where two things stand in each other, and what they are. */
export interface Clash {
  what: "lifts" | "lift at a splitter" | "splitters" | "belt through a lift" | "belts" | "pipes" | "belt and pipe";
  at: Vec3;
}
type Part = [from: Vec3, to: Vec3];
interface Lift {
  x: number;
  z: number;
  low: number;
  high: number;
}

/** The widths of a lift, a belt, a pipe and a splitter, and the height that a belt with its items needs. */
const LIFT = 2,
  BELT = 2,
  PIPE = 1.3,
  SPLITTER = 4,
  TALL = 1.5,
  /** From the middle of a pipe to the top of a belt above it: half of the pipe, and the belt itself. The items are above the belt, thus they need nothing here. */
  UNDER = 1.2,
  /** The parts of a belt that belong to the splitter at its end. */
  JOINT = SPLITTER / 2 + 0.6,
  /** How far two parts can be in each other: rounded numbers, and corners that the game draws a little beside the point. */
  SLACK = 0.2,
  /** The steps along a part, in meters. */
  STEP = 0.5;

const flat = (p: Vec3, q: Vec3) => Math.hypot(p[0] - q[0], p[2] - q[2]);
const beside = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z));
const partsOf = (path: Vec3[]) => path.slice(1).map((q, i): Part => [path[i], q]);
const isLift = ([p, q]: Part) => flat(p, q) < 0.05 && Math.abs(p[1] - q[1]) > 0.5;
/** The point of a part that is the nearest to a point. */
function nearest(p: Vec3, [a, b]: Part): Vec3 {
  const d = b.map((v, k) => v - a[k]),
    size = d.reduce((sum, v) => sum + v * v, 0) || 1,
    t = Math.max(0, Math.min(1, d.reduce((sum, v, k) => sum + v * (p[k] - a[k]), 0) / size));
  return a.map((v, k) => v + d[k] * t) as Vec3;
}
/** If the open end of a belt or a pipe is in front of a lift. A belt has a flat end, so the lift can touch it. */
function stopsBefore([end, before]: Part, { x, z }: { x: number; z: number }) {
  const long = flat(end, before) || 1;
  return ((x - end[0]) * (end[0] - before[0]) + (z - end[2]) * (end[2] - before[2])) / long > LIFT / 2 - SLACK && Math.hypot(x - end[0], z - end[2]) < LIFT;
}
/** If a lift starts or ends right at a side of a splitter, as the game puts it: 1 m from the middle of the splitter. */
const startsAt = (l: Lift, [x, y, z]: Vec3) =>
  Math.abs(Math.hypot(l.x - x, l.z - z) - 1) < 0.05 && Math.min(Math.abs(l.x - x), Math.abs(l.z - z)) < 0.05 && [l.low, l.high].some((h) => Math.abs(h - y) < 0.05);
/** The least and the most of some points along x, y and z, with the space around them where something can be in the way. */
type Box = [min: number, max: number][];
const boxOf = (points: Vec3[]): Box => [0, 1, 2].map((k) => [Math.min(...points.map((p) => p[k])) - BELT, Math.max(...points.map((p) => p[k])) + BELT]);
/** What is not in the box is too far away. This is much faster than the exact distance. */
const isIn = ([x, y, z]: Vec3, [a, b, c]: Box) => x >= a[0] && x <= a[1] && y >= b[0] && y <= b[1] && z >= c[0] && z <= c[1];
const areApart = (a: Box, b: Box) => a.some(([min, max], k) => min > b[k][1] || max < b[k][0]);
/** The points along a part. */
const along = ([p, q]: Part): Vec3[] => {
  const n = Math.max(1, Math.ceil(flat(p, q) / STEP));
  return Array.from({ length: n + 1 }, (_, i) => p.map((v, k) => v + ((q[k] - v) * i) / n) as Vec3);
};

/** The belts, the lifts, the pipes, and the splitters and mergers of a factory. */
export function linesIn(buildings: BuildingData[]): Required<Lines> {
  const lines: Required<Lines> = { belts: [], pipes: [], splitters: [], junctions: [] };
  for (const b of buildings) {
    if (b.path) (/^Pipeline/.test(b.type) ? lines.pipes : /^Conveyor/.test(b.type) ? lines.belts : []).push(b.path.map((p) => placed(b, p)));
    else if (b.top && /^ConveyorLift/.test(b.type)) lines.belts.push([placed(b, [0, 0, 0]), placed(b, b.top)]);
    else if (/^ConveyorAttachment/.test(b.type)) lines.splitters.push(b.position);
    else if (/^PipelineJunction/.test(b.type)) lines.junctions.push(b.position);
  }
  return lines;
}

/** Find lines that overlap, which nobody can build in the game. Lines that continue each other, or that meet in a splitter, a merger or a junction, do not clash. */
export function clashes({ belts = [], pipes = [], splitters = [], junctions = [] }: Lines): Clash[] {
  const found: Clash[] = [],
    lifts = belts.flatMap((path) =>
      partsOf(path)
        .filter(isLift)
        .map(([[x, y0, z], [, y1]]): Lift => ({ x, z, low: Math.min(y0, y1), high: Math.max(y0, y1) })),
    ),
    pairs = <T>(list: T[], f: (a: T, b: T) => void) => {
      for (let i = 0; i < list.length; i++) for (let k = i + 1; k < list.length; k++) f(list[i], list[k]);
    },
    atSplitter = (p: Vec3) => splitters.some((s) => Math.abs(s[0] - p[0]) < JOINT && Math.abs(s[2] - p[2]) < JOINT && Math.abs(s[1] - p[1]) < TALL);
  pairs(lifts, (a, b) => {
    const low = Math.max(a.low, b.low);
    if (beside(a, b) < LIFT - SLACK && Math.min(a.high, b.high) - low > 0.9) found.push({ what: "lifts", at: [a.x, low, a.z] });
  });
  pairs(splitters, (a, b) => {
    if (beside({ x: a[0], z: a[2] }, { x: b[0], z: b[2] }) < SPLITTER - SLACK && Math.abs(a[1] - b[1]) < 2 - SLACK) found.push({ what: "splitters", at: a });
  });
  for (const l of lifts)
    for (const [x, y, z] of splitters)
      if (!startsAt(l, [x, y, z]) && beside(l, { x, z }) < (LIFT + SPLITTER) / 2 - SLACK && l.low < y + 0.6 && l.high > y - 0.4)
        found.push({ what: "lift at a splitter", at: [l.x, y, l.z] });

  const lines = [...belts.map((path) => ({ path, pipe: false })), ...pipes.map((path) => ({ path, pipe: true }))].map(({ path, pipe }) => ({
    pipe,
    path,
    level: partsOf(path)
      .filter((l) => !isLift(l))
      .map((part) => ({ part, box: boxOf(part), points: along(part) })),
    ends: [path[0], path.at(-1)!],
    box: boxOf(path),
  }));
  // A belt meets a lift only at the two ends of the lift.
  for (const {
    level,
    pipe,
    path,
    box: [across, , deep],
  } of lines) {
    const ends = [
      [path[0], path[1]],
      [path.at(-1)!, path.at(-2)!],
    ] as Part[];
    for (const l of lifts) {
      if (l.x < across[0] || l.x > across[1] || l.z < deep[0] || l.z > deep[1]) continue;
      for (const { points, box } of level) {
        // The box has more space around it than the two need.
        if (l.x < box[0][0] || l.x > box[0][1] || l.z < box[2][0] || l.z > box[2][1]) continue;
        const hit = points.find(
          (p) =>
            p[1] > l.low + TALL && p[1] < l.high - TALL && Math.hypot(p[0] - l.x, p[2] - l.z) < (LIFT + (pipe ? PIPE : BELT)) / 2 - SLACK && !ends.some((e) => stopsBefore(e, l)),
        );
        if (!hit) continue;
        found.push({ what: "belt through a lift", at: hit });
        break;
      }
    }
  }
  pairs(lines, (a, b) => {
    if (areApart(a.box, b.box)) return;
    const room = ((a.pipe ? PIPE : BELT) + (b.pipe ? PIPE : BELT)) / 2 - SLACK,
      /** The height that the two need, at a point of each one. */
      tall = (p: Vec3, q: Vec3) => (a.pipe && b.pipe ? PIPE : (a.pipe && p[1] < q[1]) || (b.pipe && q[1] < p[1]) ? UNDER : TALL),
      isOn = (p: Vec3, { level }: typeof a) => level.some(({ part, box }) => isIn(p, box) && near(p, nearest(p, part))),
      // Two that go on from each other, or that meet at a junction, are near to each other there.
      jointsOf = () => [
        ...(a.pipe && b.pipe ? [...a.ends.filter((p) => isOn(p, b)), ...b.ends.filter((p) => isOn(p, a))] : []),
        ...(a.pipe === b.pipe ? a.ends.filter((p) => b.ends.some((q) => near(p, q))) : []),
        ...(a.pipe && b.pipe ? junctions : []),
      ];
    let joints: Vec3[] | undefined;
    for (const { box, points } of a.level) {
      // Most parts of two lines are far from each other, also where the lines as a whole are not.
      const others = b.level.filter((o) => !areApart(box, o.box));
      if (!others.length) continue;
      const hit = points.find((p) => {
        if (!others.some((o) => isIn(p, o.box))) return false;
        joints ??= jointsOf();
        if (joints.some((q) => flat(p, q) < BELT + SLACK && Math.abs(p[1] - q[1]) < BELT) || (!a.pipe && !b.pipe && atSplitter(p))) return false;
        return others.some(({ part, box }) => {
          if (!isIn(p, box)) return false;
          const q = nearest(p, part);
          return flat(p, q) < room && Math.abs(p[1] - q[1]) < tall(p, q) - SLACK && (a.pipe || b.pipe || !atSplitter(q));
        });
      });
      if (!hit) continue;
      found.push({ what: a.pipe && b.pipe ? "pipes" : a.pipe || b.pipe ? "belt and pipe" : "belts", at: hit });
      break;
    }
  });
  return found;
}
const near = (p: Vec3, q: Vec3) => flat(p, q) < 0.6 && Math.abs(p[1] - q[1]) < 0.6;
