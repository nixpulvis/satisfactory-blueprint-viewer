// Draws a blueprint as one of many copies in a model: at a place, with two floors that the viewer can move apart, and with belts that show
// what they carry there. drawBlueprint is for a page that shows a single file, with its layers.
import { LIFT_TURNS, liftHeads, nearOf, shape } from "./draw.js";
import { kindOf } from "./catalog.js";
import { idleBelts } from "./idle.js";
import { socketAt, wiring } from "./power.js";
import { placed, type Blueprint, type BuildingData } from "./read.js";
import { liftHead, wire } from "../model/parts.js";
import * as THREE from "three";
import { MATERIALS, box, merge, turned, type BeltStyle, type Group, type LiftHead, type Model, type Vec3 } from "../model/index.js";

export interface CopyOptions {
  /** The group that it goes in. Without one, it goes in the model itself. */
  group?: Group;
  /** The place of its middle on the ground. */
  at?: Vec3;
  /** How to draw a belt or a lift, and the mark of a pipe. Without it, each has the mark of the file, and a belt has items if the machines use it. */
  style?(line: BuildingData): BeltStyle;
  /** If the fluid in a pipe goes against its path. The arrows on the pipes show the way. */
  against?(pipe: BuildingData): boolean;
  /** The parts of a pipe, each in the direction of its fluid (pipeRuns of an Analysis). Without them, the pipe has one part, as against says. */
  runs?(pipe: BuildingData): { path: Vec3[]; moving: boolean }[] | undefined;
  /** The name of a building for the legend. The belts and the pipes have theirs from the model. */
  nameOf?(building: BuildingData): string | undefined;
}

/** The parts of a copy. Without an upper floor, all is in lower. */
export interface DrawnCopy {
  /** What does not move: the parts between the floors. */
  whole: Group;
  lower: Group;
  upper: Group;
}

/** The model draws the top of a belt this far above its connectors. */
const BELT_TOP = 0.1,
  /** A floor that is this much higher than the lowest one is a floor of its own. */
  APART = 6;

const floorOf = (b: BuildingData) => {
  const { shape: s } = kindOf(b.type);
  return s.is === "floor" ? s : undefined;
};

/** The height of the top of the upper floor, or nothing if the blueprint has only one floor. */
export function upperFloor({ buildings }: Blueprint): number | undefined {
  const tops = buildings.flatMap((b) => {
      const s = floorOf(b);
      return s ? [b.position[1] + s.h / 2] : [];
    }),
    // The machines of a blueprint can stand on a floor that is not in it.
    low = Math.min(...tops, ...buildings.flatMap((b) => (kindOf(b.type).shape.is === "machine" ? [b.position[1]] : []))),
    high = tops.filter((y) => y > low + APART);
  return high.length ? Math.min(...high) : undefined;
}

/** Floors side by side become one slab, so that only the outside has an edge. */
function slabs(floors: BuildingData[]) {
  const sets = new Map<string, BuildingData[]>(),
    list: { b: BuildingData; from: Vec3; to: Vec3 }[] = [];
  for (const b of floors) {
    const key = [b.type, b.position[1].toFixed(2), b.paint].join();
    sets.set(key, [...(sets.get(key) ?? []), b]);
  }
  for (const set of sets.values()) {
    const { w, l, h } = floorOf(set[0])!,
      [x0, , z0] = set[0].position,
      whole = (v: number) => Math.abs(v - Math.round(v)) < 0.01,
      cells = new Map<string, BuildingData>(),
      runs: { b: BuildingData; x: number; from: number; to: number; wide: number }[] = [];
    for (const b of set) {
      const [i, k] = [(b.position[0] - x0) / w, (b.position[2] - z0) / l];
      // Only squares on one grid fit together in each direction.
      if (w !== l || !whole(i) || !whole(k) || Math.abs(b.rotation[0]) + Math.abs(b.rotation[2]) > 0.01 || !whole((4 * Math.asin(Math.min(1, Math.abs(b.rotation[1])))) / Math.PI))
        list.push({ b, from: [-w / 2, -h / 2, -l / 2], to: [w / 2, h / 2, l / 2] });
      else cells.set([Math.round(i), Math.round(k)].join(), b);
    }
    const spots = [...cells].map(([at, b]) => ({ b, at: at.split(",").map(Number) })).sort((p, q) => p.at[0] - q.at[0] || p.at[1] - q.at[1]);
    for (const { b, at } of spots) {
      const last = runs.at(-1);
      if (last && last.x === at[0] && last.to === at[1]) last.to++;
      else runs.push({ b, x: at[0], from: at[1], to: at[1] + 1, wide: 1 });
    }
    const joined: typeof runs = [];
    for (const run of runs) {
      const before = joined.find((q) => q.x + q.wide === run.x && q.from === run.from && q.to === run.to);
      if (before) before.wide++;
      else joined.push(run);
    }
    for (const { b, x, from, to, wide } of joined) {
      const y = b.position[1],
        corner = (i: number, k: number, up: number): Vec3 => [x0 + (i - 0.5) * w, y + (up * h) / 2, z0 + (k - 0.5) * l];
      list.push({ b: { ...b, position: [0, 0, 0], rotation: [0, 0, 0, 1] }, from: corner(x, from, -1), to: corner(x + wide, to, 1) });
    }
  }
  return list;
}

/** The sockets of each type of building. They take a while to find, and a page can draw hundreds of copies. */
const SOCKETS = new Map<string, THREE.Object3D>();
function socketOf(g: Group, type: string, joint: THREE.Vector3) {
  const key = [type, ...joint.toArray().map((v) => v.toFixed(2)), ...g.scale.toArray()].join();
  if (!SOCKETS.has(key)) {
    g.updateWorldMatrix(true, true);
    SOCKETS.set(key, socketAt(g, joint));
  }
  return SOCKETS.get(key)!.clone();
}

/** Draw a blueprint in a group. at is the place of its middle on the ground. */
export function drawCopy(model: Model, parent: Group, blueprint: Blueprint, { at, style, against, runs, nameOf }: CopyOptions = {}): DrawnCopy {
  // The usual paint of the game is not a choice of the player.
  const buildings = blueprint.buildings.map((b) => (b.paint === "Slot0" ? { ...b, paint: undefined } : b)),
    byId = new Map(buildings.map((b) => [b.id, b])),
    whole = turned(parent, { at }),
    [low, up] = [turned(whole), turned(whole)],
    still = new Map([whole, low, up].map((g) => [g, turned(g)])),
    floor = upperFloor(blueprint),
    near = nearOf(buildings),
    moving = { belts: true, idle: style ? new Set<string>() : idleBelts(buildings) },
    /** If a height is on the upper floor. The bottom of its floor belongs to it. */
    isUp = (y: number) => floor !== undefined && y > floor - 1.01,
    pipes = new Map<Group, { path: Vec3[]; moving: boolean; mark: number }[]>(),
    places = new Map(
      buildings.map((b) => [b.id, new THREE.Matrix4().compose(new THREE.Vector3(...b.position), new THREE.Quaternion(...b.rotation), new THREE.Vector3(...b.scale))]),
    ),
    power = wiring(buildings, places),
    wired = new Set([...power.ends.values()].flat());
  model.lowerFloors.push(low);
  model.upperFloors.push(up);

  for (const { b, from, to } of slabs(buildings.filter(floorOf))) {
    const y = placed(b, to)[1],
      g = isUp(y) ? up : low,
      h = place(still.get(g)!, b),
      material = floorOf(b)!.glass ? MATERIALS.glassFloor : b.paint === "Concrete" ? MATERIALS.path : g === up ? MATERIALS.slabUpper : MATERIALS.slab;
    box(h, { size: to.map((v, i) => v - from[i]) as Vec3, at: to.map((v, i) => (v + from[i]) / 2) as Vec3, material, edges: true });
  }

  for (const b of buildings) {
    const kind = kindOf(b.type),
      s = kind.shape,
      path = b.path?.map((p) => placed(b, p)),
      heights = path?.map((p) => p[1]) ?? [b.position[1]],
      level = isUp(Math.min(...heights)) ? up : low;
    if (s.is === "floor" || s.is === "wire") continue;
    if (s.is === "lift") {
      const run = through(b, byId);
      if (!run) continue;
      const [bottom, top] = [run.from, run.to].sort((p, q) => p - q),
        look = style?.(b) ?? { mark: s.mark, moving: !moving.idle.has(b.id) },
        between = floor !== undefined && !isUp(bottom) && isUp(top),
        g = place(between ? whole : level, { ...b, position: [b.position[0], 0, b.position[2]] }, LIFT_TURNS),
        // The first lift has the head at the start, and the last one has the head at the end.
        heads = [...new Set([b, run.last])].flatMap((lift) => liftHeads(lift, look.mark ?? s.mark, near).map((head) => ({ lift, head }))),
        // The lift ends in its head, or it goes on into the floor.
        past = (end: LiftHead["end"]) => (heads.some(({ head }) => head.end === end) ? 0 : 0.5),
        [from, to] = [bottom - past("bottom"), top + past("top")];
      // Each head moves with its own floor.
      for (const { lift, head } of heads) liftHead(place(still.get(between && head.end === "top" ? up : between ? low : level)!, lift), head);
      if (between) model.floorLift(g, { at: [0, 0], down: run.from > run.to, bottom: from - 0.1, to: to - 1.1, ...look });
      else model.lift(g, { at: [0, 0], bottom: from, top: to, down: run.from > run.to, ...look });
      continue;
    }
    if (s.is === "belt") {
      if (path && path.length > 1) model.belt(level, path.map(([x, y, z]): Vec3 => [x, y + BELT_TOP, z]), style?.(b) ?? { mark: s.mark, moving: !moving.idle.has(b.id) }); // prettier-ignore
      continue;
    }
    if (s.is === "pipe" && path?.length === 2) {
      pipes.set(level, [
        ...(pipes.get(level) ?? []),
        ...(runs?.(b) ?? [{ path: against?.(b) ? path.reverse() : path, moving: true }]).map((run) => ({ ...run, mark: style?.(b).mark ?? s.mark })),
      ]);
      continue;
    }
    if (s.is === "pipe") model.note("pipe" + s.mark, level);
    model.note(nameOf?.(b), level);
    const g = place(still.get(level)!, b);
    g.scale.set(...b.scale);
    shape(model, level, g, b, kind, moving, near);
    for (const joint of power.joints.get(b.id) ?? []) {
      if (!wired.has(joint)) continue;
      const at = places.get(b.id)!,
        socket = socketOf(g, b.type, joint.clone().applyMatrix4(at.clone().invert()));
      g.add(socket);
      // The power line ends at the socket.
      joint.copy(socket.position).applyMatrix4(at);
    }
  }
  for (const [b, ends] of power.ends) {
    // The floor of an end is the one of its building.
    const [one, two] = ends.map((p, i) => ({ at: p.toArray() as Vec3, up: isUp(byId.get(b.wire![i])?.position[1] ?? p.y) })),
      [from, to] = one.up ? [two, one] : [one, two];
    if (from.up === to.up) {
      const level = to.up ? up : low;
      model.note(nameOf?.(b), level);
      wire(still.get(level)!, { from: from.at, to: to.at });
    } else {
      model.note(nameOf?.(b), whole);
      model.deckWire(whole, { from: from.at, to: to.at });
    }
  }
  for (const [g, list] of pipes)
    model.pipes(
      g,
      list.map((q) => q.path),
      { arrows: (i) => list[i].moving, mark: (i) => list[i].mark },
    );
  for (const g of still.values()) merge(g);
  return { whole, lower: low, upper: up };
}

/** A group with the place and the direction of a building. */
function place(parent: Group, { position, rotation }: BuildingData, turns = 0) {
  const g = new THREE.Group();
  g.position.set(...position);
  g.quaternion.set(...rotation);
  parent.add(g);
  return turns ? turned(g, { turns }) : g;
}

/** The two heights of a lift, and its last part. At a floor hole, the game has one lift below it and one above. The model draws them as one, from the first of the two. */
function through(first: BuildingData, byId: Map<string, BuildingData>) {
  const startOf = (b: BuildingData) => b.holes?.[0],
    endOf = (b: BuildingData) => b.holes?.[1],
    lifts = [...byId.values()].filter((b) => b.top && b.holes),
    before = startOf(first) && lifts.some((b) => endOf(b) === startOf(first));
  if (before) return;
  let last = first;
  for (const seen = new Set([first]); endOf(last);) {
    const next = lifts.find((b) => startOf(b) === endOf(last));
    if (!next || seen.has(next)) break;
    seen.add(next);
    last = next;
  }
  return { last, from: first.position[1], to: last.position[1] + (last.top?.[1] ?? 4) };
}
