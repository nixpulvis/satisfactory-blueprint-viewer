// Where a pipe can go straight on to the next row or to the next floor inside a blueprint, so that the copies need no pipe outside.
import { kindOf } from "../blueprint/catalog.js";
import { connectorsOf } from "../blueprint/connectors.js";
import type { Blueprint, Building } from "../blueprint/read.js";
import type { Vec3 } from "../model/index.js";
import { lanesOf } from "./lanes.js";
import { place, readPiece, type Port } from "./piece.js";

/** The ways of one pipe through its blueprint. All places are those of the blueprint. */
export interface Through {
  /** To the next row, along z: from a junction of this copy to a junction of the next one, where both have a free arm. */
  row?: { from: Vec3; to: Vec3 };
  /** To the next floor, straight up from a point of a pipe to the same point of the copy above. thickness is that of the floor, which needs a hole there. */
  floor?: { at: Vec3; thickness: number };
}

interface Box {
  min: Vec3;
  max: Vec3;
}

/** Half of the width that a pipe needs, and half of a junction. */
const PIPE = 0.7,
  JOINT = 1,
  /** A point for a new junction is looked for in steps of this. */
  STEP = 0.5,
  NEAR = 0.05;

const isJoint = ({ type }: Building) => type.startsWith("PipelineJunction"),
  isPipe = ({ type }: Building) => /^Pipeline(MK2)?(_NoIndicator)?$/.test(type),
  hit = (a: Box, b: Box) => a.min.every((v, i) => v < b.max[i] - NEAR && a.max[i] > b.min[i] + NEAR),
  /** The space around a straight line. */
  around = (a: Vec3, b: Vec3, side: number, [down, up] = [side, side]): Box => ({
    min: a.map((v, i) => Math.min(v, b[i]) - (i === 1 ? down : side)) as Vec3,
    max: a.map((v, i) => Math.max(v, b[i]) + (i === 1 ? up : side)) as Vec3,
  });

/** The space that a building takes. A belt has room for its items. */
function boxesOf(b: Building): Box[] {
  const s = kindOf(b.type).shape,
    at = b.position;
  if (s.is === "wire") return [];
  if (b.path) {
    const path = b.path.map((p) => place(p, b));
    return path.slice(1).map((p, i) => (isPipe(b) ? around(path[i], p, PIPE) : around(path[i], p, 1, [0.5, 1.5])));
  }
  if (b.top) return [around(at, place(b.top, b), 1)];
  const thin = s.is === "pole" ? 1 : 2 * JOINT,
    [w, l] = "w" in s && "l" in s ? [s.w, s.l] : [thin, thin],
    h = "h" in s ? s.h : 2 * JOINT,
    mid = s.is === "floor" || !("h" in s) || ("mid" in s && s.mid),
    corners = [-1, 1].flatMap((x) => [-1, 1].map((z) => place([(x * w) / 2, 0, (z * l) / 2], b))),
    y = at[1] - (mid ? h / 2 : 0);
  return [
    {
      min: [Math.min(...corners.map((c) => c[0])), y, Math.min(...corners.map((c) => c[2]))],
      max: [Math.max(...corners.map((c) => c[0])), y + h, Math.max(...corners.map((c) => c[2]))],
    },
  ];
}

/** The ways of each pipe through a blueprint, by the id of its port. A pipe that has no room for one is not in it, or has only the other one. */
export function throughOf(blueprint: Blueprint, ports = readPiece(blueprint).ports): Map<string, Through> {
  const { buildings } = blueprint,
    { min, max } = readPiece(blueprint),
    depth = max[2] - min[2],
    byId = new Map(buildings.map((b) => [b.id, b])),
    joined = new Map<string, [id: string, end: string]>(),
    boxes = buildings.flatMap((b) => boxesOf(b).map((box) => ({ b, box }))),
    base = buildings.filter((b) => kindOf(b.type).shape.is === "floor" && Math.abs(boxesOf(b)[0].min[1] - min[1]) < NEAR),
    thickness = base.length ? boxesOf(base[0])[0].max[1] - min[1] : 0,
    found = new Map<string, Through>(),
    // What is not in the blueprint, but can be there: the parts of the lanes that go on to the next copy of a row, and the ways that are already found.
    more: { port: Port; box: Box }[] = [];
  for (const b of buildings)
    for (const { name, to } of b.ends ?? []) {
      if (!to) continue;
      joined.set(b.id + "\n" + name, to);
      joined.set(to.join("\n"), [b.id, name]);
    }
  for (const { port, at, next } of lanesOf(blueprint, ports))
    // A row takes all of its items at one end, so there only the lanes of the same way go on.
    if (next) more.push({ port, box: around(next, [at[0] < (min[0] + max[0]) / 2 ? max[0] : min[0], next[1], next[2]], port.pipe ? PIPE : 1) });

  for (const port of ports) {
    if (!port.pipe) continue;
    const net = new Set<Building>(),
      visit = (id: string) => {
        const b = byId.get(id);
        if (!b || net.has(b) || !(isJoint(b) || isPipe(b))) return;
        net.add(b);
        for (const c of connectorsAt(b)) visit(joined.get(b.id + "\n" + c)?.[0] ?? "");
      };
    visit(port.end[0]);
    const left = port.at[0] < (min[0] + max[0]) / 2,
      others = more.filter((m) => m.port !== port && m.port.at[0] < (min[0] + max[0]) / 2 === left).map((m) => m.box),
      isFree = (box: Box, but: (b: Building) => boolean) => ![...boxes.filter(({ b }) => !but(b)).map((q) => q.box), ...others].some((q) => hit(box, q)),
      ways: Through = {},
      /** The free arms of the junctions that go in a direction along z. */
      arms = (way: number) =>
        [...net].filter(isJoint).flatMap((b) =>
          connectorsOf(b.type).flatMap((c) => {
            const at = place(c.at, b);
            return !joined.has(b.id + "\n" + c.name) && Math.abs(at[2] - b.position[2] - way * JOINT) < NEAR ? [{ b, at: b.position }] : [];
          }),
        );
    const rows = arms(1)
      .flatMap((a) => arms(-1).map((z) => ({ a, z, long: z.at[2] + depth - a.at[2] })))
      .filter(({ a, z }) => Math.abs(a.at[0] - z.at[0]) + Math.abs(a.at[1] - z.at[1]) < NEAR)
      .sort((p, q) => p.long - q.long);
    for (const { a, z } of rows) {
      const here = around(a.at, [a.at[0], a.at[1], max[2]], PIPE),
        there = around([z.at[0], z.at[1], min[2]], z.at, PIPE);
      // The pipe starts at its junctions, and not in them.
      here.min[2] = a.at[2] + JOINT;
      here.max[2] = max[2];
      there.min[2] = min[2];
      there.max[2] = z.at[2] - JOINT;
      if (![here, there].every((box) => box.min[2] >= box.max[2] || isFree(box, () => false))) continue;
      ways.row = { from: a.at, to: z.at };
      more.push({ port, box: here }, { port, box: there });
      break;
    }
    // Up from a straight piece, with room for a junction in it. The nearest one to the opening is the best.
    const points = [...net].filter(isPipe).flatMap((b) => {
      const [p, q] = [b.path![0], b.path!.at(-1)!].map((v) => place(v, b)),
        long = Math.hypot(...p.map((v, i) => q[i] - v));
      if (b.path!.length > 2 || Math.abs(p[1] - q[1]) > NEAR) return [];
      return Array.from({ length: Math.max(0, Math.floor((long - 2 * JOINT) / STEP + 1 + 1e-6)) }, (_, i) => {
        const k = (JOINT + i * STEP) / long;
        return { b, at: p.map((v, n) => v + (q[n] - v) * k) as Vec3 };
      });
    });
    points.sort((p, q) => far(p.at, port.at) - far(q.at, port.at));
    const up = points.find(({ b, at }) => {
      const box = around([at[0], min[1] + thickness, at[2]], [at[0], max[1], at[2]], PIPE, [0, 0]);
      return isFree(box, (o) => o === b) && isFree(around(at, at, JOINT, [0.5, JOINT]), (o) => o === b);
    });
    if (up) ways.floor = { at: up.at, thickness };
    if (up || ways.row) found.set(port.id, ways);
  }
  return found;
}

const far = (a: Vec3, b: Vec3) => Math.hypot(...a.map((v, i) => v - b[i])),
  connectorsAt = (b: Building) => (isPipe(b) ? ["PipelineConnection0", "PipelineConnection1"] : connectorsOf(b.type).map((c) => c.name));
