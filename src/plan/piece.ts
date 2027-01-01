// Turns a blueprint into a piece of a plan: what goes in, what comes out, and where. It works with any blueprint, because it
// only follows the belts and the pipes and reads the recipes of the machines.
import type { Blueprint, BuildingData, End } from "../blueprint/read.js";
import { kindOf } from "../blueprint/catalog.js";
import { connectorsOf } from "../blueprint/connectors.js";
import { markOf } from "../blueprint/marks.js";
import { balanceOf, type Limit } from "./balance.js";
import { isOut, isOutAt, isSink, isWorker, joints, keyOf, recipeOf } from "./joined.js";
import { Item } from "./item.js";
import { worksOf, type Work } from "./works.js";
import { BELTS, PIPES, RECIPES, isFluid, isGenerator, isMachine, itemName, powerOf, shardsFor, SINK_POWER } from "./recipes.js";
import type { Vec3 } from "../model/index.js";

/** A place where a belt or a pipe comes into a factory or leaves it. */
export interface FactoryPort {
  /** It is the same each time for the same blueprint. */
  id: string;
  out: boolean;
  pipe: boolean;
  /** The place in the blueprint. */
  at: Vec3;
  /** The building with this opening, and the name of its end. The ids change when the game saves the blueprint again. */
  end: [id: string, name: string];
  /** What can go through it. A belt takes everything, thus a port that feeds a machine with two parts has both. An empty list is anything. The first one is what its belts are made for. */
  items: Item[];
  /** The most that its belt or pipe can carry in a minute. */
  most: number;
  /** An input whose items can also come in at the other end of its lane, if a person turns its splitters (withTurnedLanes of a Factory). */
  turns?: boolean;
  /** It goes only to an AWESOME Sink, thus it takes everything that has points. */
  sink?: boolean;
  /** With sink: it takes all parts, also those without points, such as a container in a plan. */
  stores?: boolean;
  /** It is a machine or a splitter without a belt, thus the place is not exact. */
  bare?: boolean;
}

export interface MachineGroup {
  /** The id of one of them. */
  first: string;
  /** Its key in RECIPES. */
  recipe: string;
  count: number;
  clock: number;
  boost: number;
  /** The part of the time that they work. It is below 1 if they wait for parts, or if their product has no place to go. */
  efficiency: number;
}

export interface Piece {
  machines: MachineGroup[];
  /** Items per minute at the speed of the blueprint: above 0 is what it makes, and below 0 is what it needs. What it uses or sinks itself does not count. */
  net: Record<string, number>;
  ports: FactoryPort[];
  /** The number of AWESOME Sinks. */
  sinks: number;
  /** What its own machines send to them in a minute. */
  sunk: Record<string, number>;
  /** The machines that work less than their clock speed permits, by the id of the building. */
  limits: Map<string, Limit>;
  /** What each building takes, makes and needs, by its id. */
  works: Map<string, Work>;
  /** The power that its generators make, in MW. */
  production: number;
  /** The power of all that is not a machine or a sink, such as pumps and lights, in MW. */
  other: number;
  /** The corners of the space that it takes. */
  min: Vec3;
  max: Vec3;
  /** The corners of its buildings alone, without the rest of the foundations below them. Two blueprints can share a foundation. */
  tight: { min: Vec3; max: Vec3 };
  /** The thickness of the floor that its machines need below them, if it is not in the blueprint. If it is, this is 0. */
  slab: number;
  /** What the plan leaves out, for the person. */
  notes: string[];
}

const itemsAt = (keys: string[]) => keys.map(Item.of);
const isLine = (e: End) => /^(ConveyorAny|PipelineConnection)/.test(e.name);

/** The place of the free end of a belt, a lift or a pipe. */
export function endAt(b: BuildingData, e: End): Vec3 {
  const last = e.name.endsWith("1"),
    p: Vec3 = b.path ? b.path.at(last ? -1 : 0)! : b.top && last ? b.top : [0, 0, 0];
  return place(p, b);
}
/** A point of a building, in the blueprint. */
export function place([x, y, z]: Vec3, { position, rotation: [a, b, c, w] }: BuildingData): Vec3 {
  // The usual formula for a turn with a quaternion.
  const t = [2 * (b * z - c * y), 2 * (c * x - a * z), 2 * (a * y - b * x)];
  return [x + w * t[0] + b * t[2] - c * t[1], y + w * t[1] + c * t[0] - a * t[2], z + w * t[2] + a * t[1] - b * t[0]].map((v, i) => v + position[i]) as Vec3;
}

/** The thickness of the floor that a person builds for a blueprint without one. */
const SLAB = 1,
  /** The width of a foundation. */
  TILE = 8;

/** The corners of a building on the ground, or the points of a belt or a pipe. A lane ends at the side of its blueprint, so its width does not count. */
export function outlineOf(b: BuildingData): Vec3[] {
  const s = kindOf(b.type).shape;
  if (s.is === "wire") return [];
  if (b.path) return b.path.map((p) => place(p, b));
  const [w, l] = "w" in s && "l" in s ? [s.w, s.l] : [0, 0];
  return [-1, 1].flatMap((x) => [-1, 1].map((z) => place([(x * w) / 2, 0, (z * l) / 2], b)));
}
/** The corners of the space that a blueprint takes, and the thickness of the floor that a person builds for it. */
function boundsOf({ buildings, designer }: Blueprint) {
  const min: Vec3 = [Infinity, Infinity, Infinity],
    max: Vec3 = [-Infinity, -Infinity, -Infinity],
    shapes = buildings.map((b) => ({ b, s: kindOf(b.type).shape })),
    floors = shapes.flatMap(({ b, s }) => (s.is === "floor" ? [b.position[1] - s.h / 2] : [])),
    machines = shapes.flatMap(({ b, s }) => (s.is === "machine" ? [b.position[1]] : [])),
    // The floors give the size. A blueprint whose machines stand on a floor that is not in it takes the space of all its buildings.
    onFloor = floors.length > 0 && Math.min(...floors) <= Math.min(...machines);
  for (const { b, s } of shapes) {
    const h = "h" in s ? s.h : 1,
      y = b.position[1];
    if (!onFloor || s.is === "floor")
      for (const p of outlineOf(b))
        for (const i of [0, 2]) {
          min[i] = Math.min(min[i], p[i]);
          max[i] = Math.max(max[i], p[i]);
        }
    min[1] = Math.min(min[1], s.is === "floor" ? y - h / 2 : y);
    max[1] = Math.max(max[1], s.is === "floor" ? y + h / 2 : y + h);
  }
  if (!buildings.length) {
    min.fill(0);
    max.splice(0, 3, designer[0] * 8, 1, designer[1] * 8);
  }
  const tight = { min: [...min] as Vec3, max: [...max] as Vec3 };
  // Below them, a person builds whole foundations, on the grid of the designer. But where lanes go on to the next copy, that is the side.
  if (!onFloor && machines.length) {
    const joined = joints(buildings),
      // The open ends, and which way each one goes on.
      open = buildings.flatMap((b) =>
        b.path
          ? (b.ends ?? []).filter((e) => !joined.has(keyOf(b.id, e.name))).map((e) => ({ at: endAt(b, e), before: place(b.path!.at(e.name.endsWith("1") ? -2 : 1)!, b) }))
          : [],
      );
    for (const i of [0, 2]) {
      const line = (designer[i / 2] % 2) * (TILE / 2),
        goesOn = (v: number) => open.some(({ at, before }) => Math.abs(at[i] - v) < 0.05 && Math.abs(at[i] - before[i]) > 0.05);
      if (goesOn(min[i]) && goesOn(max[i])) continue;
      min[i] = Math.floor((min[i] - line + 0.01) / TILE) * TILE + line;
      max[i] = Math.ceil((max[i] - line - 0.01) / TILE) * TILE + line;
    }
  }
  return { min, max, tight, slab: machines.length && !onFloor ? SLAB : 0 };
}

/** What pieceOf in items.ts starts from. The items of an opening are in no order. */
export function readPiece(blueprint: Blueprint): Piece {
  const { buildings } = blueprint,
    { min, max, tight, slab } = boundsOf(blueprint),
    joined = joints(buildings),
    /** The place of the free arm of a junction, if it is at the side of the blueprint. The other free arms lead nowhere. */
    armAt = (b: BuildingData, e: End) => {
      const arm = connectorsOf(b.type).find((c) => c.name === e.name),
        at = arm && !joined.has(keyOf(b.id, e.name)) ? place(arm.at, b) : undefined;
      return at && [0, 2].some((i) => Math.min(Math.abs(at[i] - min[i]), Math.abs(at[i] - max[i])) < 0.05) ? at : undefined;
    },
    { limits, sunk } = balanceOf(buildings, (b, e) => !!armAt(b, e)),
    works = worksOf(buildings, limits),
    byId = new Map(buildings.map((b) => [b.id, b])),
    groups = new Map<string, MachineGroup>(),
    net: Record<string, number> = {},
    notes: string[] = [];
  let idle = 0,
    unknown = 0,
    generators = 0,
    production = 0,
    other = 0;
  for (const b of buildings) {
    const recipe = recipeOf(b),
      r = recipe ? RECIPES[recipe] : undefined,
      own = works.get(b.id);
    if (isGenerator(b.type)) {
      production += own?.production ?? 0;
      if (!r) generators++;
    }
    if (!isWorker(b)) {
      if (!isSink(b) && !isMachine(b.type)) other += own?.consumption ?? 0;
      continue;
    }
    if (!r) {
      recipe ? unknown++ : idle++;
      continue;
    }
    const clock = b.clock ?? 1,
      boost = b.boost ?? 1,
      efficiency = limits.get(b.id)?.efficiency ?? 1,
      id = [recipe, clock, boost, efficiency.toFixed(4)].join(),
      g = groups.get(id) ?? { first: b.id, recipe: recipe!, count: 0, clock, boost, efficiency };
    g.count++;
    groups.set(id, g);
    for (const [i, v] of own!.in) net[i.key] = (net[i.key] ?? 0) - v;
    for (const [i, v] of own!.out) net[i.key] = (net[i.key] ?? 0) + v;
  }
  for (const i in sunk) net[i] -= sunk[i];
  for (const i in net) if (Math.abs(net[i]) < 1e-4) delete net[i];
  const say = (n: number, one: string, more: string) => n && notes.push(n === 1 ? "1 " + one : `${n} ${more}`);
  say(idle, "machine has no recipe.", "machines have no recipe.");
  say(unknown, "machine has a recipe that this page does not know.", "machines have a recipe that this page does not know.");
  say(generators, "generator has no fuel in the numbers, because the file does not say which.", "generators have no fuel in the numbers, because the file does not say which.");
  for (const waits of [true, false])
    for (const item of new Set([...limits.values()].filter((l) => l.waits === waits).map((l) => l.item))) {
      const n = [...limits.values()].filter((l) => l.waits === waits && l.item === item).length;
      if (waits) say(n, `machine gets too little ${itemName(item)}, so it waits at times.`, `machines get too little ${itemName(item)}, so they wait at times.`);
      else
        say(
          n,
          `machine makes more ${itemName(item)} than the blueprint can use, so it stops at times.`,
          `machines make more ${itemName(item)} than the blueprint can use, so they stop at times.`,
        );
    }

  // Follow the belts from an end to all machines and sinks behind it. For a pipe, both directions are possible.
  const reach = (from: BuildingData, out: boolean, pipe: boolean) => {
    const seen = new Set<string>(),
      machines = new Set<BuildingData>(),
      visit = (b: BuildingData) => {
        if (seen.has(b.id)) return;
        seen.add(b.id);
        // An input goes with the belts, and an output goes against them.
        for (const e of b.ends ?? []) if (e.pipe === pipe && e.to && (pipe || isOut(b, e) !== out)) enter(byId.get(e.to[0])!, e.to[1]);
      },
      enter = (b: BuildingData, end: string) => {
        if (isSink(b)) return void machines.add(b);
        if (!isWorker(b)) return visit(b);
        // A pipe can join the input of one machine and the output of another one.
        if (!pipe || isOutAt(b, end) === out) machines.add(b);
      };
    visit(from);
    return machines;
  };
  /** If the belts that end here also serve machines on their way: an input that goes on behind its machines, or an output that starts before them. */
  const passesOn = (from: BuildingData, out: boolean) => {
    const lane = new Set([from]);
    // From the end back along the lane, and from there the other way to the machines.
    for (const b of lane) for (const e of b.ends ?? []) if (!e.pipe && e.to && isOut(b, e) !== out && !isWorker(byId.get(e.to[0])!)) lane.add(byId.get(e.to[0])!);
    return [...lane].some((b) => reach(b, !out, false).size > 0);
  };
  const feeds = (from: BuildingData, e: End, to: BuildingData, pipe: boolean) => {
    const [id, end] = e.to!,
      next = byId.get(id)!;
    return isWorker(next) ? next === to && !isOutAt(next, end) : reach(next, false, pipe).has(to);
  };
  // An item that the blueprint makes and also needs, but with no belt or pipe between the two. The person has to bring it back.
  const around = new Set<string>(),
    makers = new Map<string, BuildingData[]>();
  for (const b of buildings) for (const [i] of RECIPES[isWorker(b) ? (recipeOf(b) ?? "") : ""]?.out ?? []) makers.set(i, [...(makers.get(i) ?? []), b]);
  for (const b of buildings)
    for (const [i] of RECIPES[isWorker(b) ? (recipeOf(b) ?? "") : ""]?.in ?? []) {
      const from = makers.get(i);
      if (!from || around.has(i)) continue;
      const pipe = isFluid(i),
        fed = from.some((m) => m.ends?.some((e) => e.pipe === pipe && e.to && isOut(m, e) && feeds(m, e, b, pipe)));
      if (!fed) around.add(i);
    }
  const names = [...around].map(itemName),
    last = names.pop();
  if (names.length) notes.push(`It makes ${names.join(", ")} and ${last}, and also needs them. The numbers are right if you bring those back to its inputs.`);
  else if (last) notes.push(`It makes ${last} and also needs it. The numbers are right if you bring that back to its input.`);
  const carries = (machines: Iterable<BuildingData>, out: boolean, pipe: boolean) => {
    const items = new Set<string>();
    for (const m of machines)
      for (const [i] of RECIPES[recipeOf(m) ?? ""]?.[out ? "out" : "in"] ?? []) if (isFluid(i) === pipe && (around.has(i) || (out ? net[i] > 0 : net[i] < 0))) items.add(i);
    return [...items];
  };
  const ports: FactoryPort[] = [],
    /** The free ends of the pipes, and what can go in or out there. */
    pipes: { b: BuildingData; e: End; at: Vec3; out: boolean; items: string[]; most: number }[] = [],
    ids = new Map<string, number>(),
    add = (b: BuildingData, e: End, p: Omit<FactoryPort, "id" | "end">) => {
      // The ids of the game change when a person saves the blueprint again, thus use the type and the place.
      const base = [p.out ? "out" : "in", b.type, ...p.at.map((v) => Math.round(v * 2) / 2)].join(" "),
        n = ids.get(base) ?? 0;
      ids.set(base, n + 1);
      ports.push({ id: n ? `${base} ${n}` : base, end: [b.id, e.name], ...p });
    };
  for (const b of buildings)
    for (const e of b.ends ?? []) {
      if (joined.has(keyOf(b.id, e.name))) continue;
      const { pipe } = e;
      if (isLine(e)) {
        const mark = markOf(b),
          most = (pipe ? PIPES : BELTS)[mark - 1] ?? (pipe ? PIPES : BELTS).at(-1)!,
          at = endAt(b, e);
        if (!pipe) {
          const out = isOut(b, e),
            machines = reach(b, out, false),
            items = carries(machines, out, false);
          // A belt that goes only to machines that get everything from the blueprint itself is not a port.
          const sink = !items.length && [...machines].some(isSink);
          // The far end of a lane that serves machines goes on to the next copy in a row, and is not a port.
          if ((!machines.size && !passesOn(b, out)) || items.length || sink) add(b, e, { out, pipe, at, items: itemsAt(items), most, ...(sink && { sink }) });
          continue;
        }
        for (const out of [false, true]) {
          const items = carries(reach(b, out, true), out, true);
          if (items.length) pipes.push({ b, e, at, out, items, most });
        }
        continue;
      }
      const out = isOut(b, e),
        machine = isWorker(b);
      // A splitter needs one input and a merger needs one output. Their other free ends are normal.
      if (!machine && !isSink(b) && !(out ? /Merger/ : /Splitter/).test(b.type)) continue;
      const behind = machine || isSink(b) ? [b] : [...reach(b, out, false)],
        items = carries(behind, out, pipe),
        sink = !out && !items.length && behind.some(isSink);
      if (!items.length && !sink) continue;
      if (machine) {
        // A machine can have more openings than its recipe uses.
        const uses = RECIPES[recipeOf(b)!][out ? "out" : "in"].filter(([q]) => isFluid(q) === pipe).length,
          full = b.ends!.filter((q) => q.pipe === pipe && isOut(b, q) === out && joined.has(keyOf(b.id, q.name))).length,
          mine = b.ends!.filter((q) => q.pipe === pipe && isOut(b, q) === out && !joined.has(keyOf(b.id, q.name))).indexOf(e);
        if (mine >= uses - full) continue;
      }
      const shape = kindOf(b.type).shape,
        up = machine && "h" in shape ? shape.h : 0;
      add(b, e, {
        out,
        pipe,
        at: place([machine ? (out ? 1.5 : -1.5) : 0, up, 0], b),
        items: itemsAt(items),
        most: (pipe ? PIPES : BELTS).at(-1)!,
        bare: true,
        ...(sink && { sink }),
      });
    }

  // A pipe can end in a junction whose free arm is at the side of the blueprint. Of more than one, the port is the one at the end of the line, which joins the fewest pipes.
  const pipesAt = (b: BuildingData) => (b.ends ?? []).filter((e) => joined.has(keyOf(b.id, e.name))).length,
    arms = buildings
      .filter((b) => b.type.startsWith("PipelineJunction"))
      .sort((p, q) => pipesAt(p) - pipesAt(q))
      .flatMap((b) => (b.ends ?? []).flatMap((e) => ({ b, e, at: armAt(b, e) }) as { b: BuildingData; e: End; at?: Vec3 }))
      .filter((a): a is { b: BuildingData; e: End; at: Vec3 } => !!a.at);
  /** All pipes that are joined to this one, not through a machine. */
  const network = (from: BuildingData) => {
    const all = new Set([from]);
    for (const b of all) for (const e of b.ends ?? []) if (e.pipe && e.to && !isWorker(byId.get(e.to[0])!)) all.add(byId.get(e.to[0])!);
    return all;
  };
  /**
   * A pipe can go straight through the blueprint, thus it is open at both sides. It is one port, as a belt is: an input is at the side where the
   * belts come in, and an output is at the other side.
   */
  const portSide = <E extends { b: BuildingData; at: Vec3 }>(one: E, out: boolean): E | (typeof arms)[number] => {
    const all = network(one.b),
      open = [...pipes, ...arms];
    for (const k of [0, 2]) {
      const isAt = (p: Vec3, side: Vec3) => Math.abs(p[k] - side[k]) < 0.05,
        [from, to] = isAt(one.at, min) ? [min, max] : [max, min];
      if (!isAt(one.at, from)) continue;
      const other = open.find((o) => o.b !== one.b && all.has(o.b) && isAt(o.at, to) && [0, 1, 2].every((i) => i === k || Math.abs(o.at[i] - one.at[i]) < 0.05));
      if (!other) continue;
      // Above 0: the belts go from the lower side to the higher one.
      const way = ports.reduce((sum, p) => sum + (p.pipe || p.bare ? 0 : (isAt(p.at, min) ? 1 : isAt(p.at, max) ? -1 : 0) * (p.out ? -1 : 1)), 0),
        first = way < 0 ? max : min;
      return (from === first) === out ? other : one;
    }
    return one;
  };
  for (const { out, items, most, ...one } of pipes) {
    const { b, e, at } = portSide(one, out);
    if (!ports.some((p) => p.pipe && p.out === out && p.end[0] === b.id && p.end[1] === e.name)) add(b, e, { out, pipe: true, at, items: itemsAt(items), most });
  }
  const order = new Map(buildings.map((b, i) => [b.id, i]));
  ports.sort((p, q) => order.get(p.end[0])! - order.get(q.end[0])!);
  for (const one of arms)
    for (const out of [false, true]) {
      const items = carries(reach(one.b, out, true), out, true).filter((i) => !ports.some((p) => p.pipe && p.out === out && p.items.includes(Item.of(i)))),
        { b, e, at } = portSide(one, out);
      if (items.length) add(b, e, { out, pipe: true, at, items: itemsAt(items), most: PIPES.at(-1)! });
    }
  return { machines: [...groups.values()], net, ports, sinks: buildings.filter(isSink).length, sunk, limits, works, production, other, min, max, tight, slab, notes };
}

/** The power that a piece needs in MW, without what its generators make. run is how fast it works: 1 is the speed of the blueprint. */
export const piecePower = ({ machines, sinks, other }: Pick<Piece, "machines" | "sinks" | "other">, run = 1) =>
  machines.reduce((sum, g) => sum + g.count * g.efficiency * powerOf(RECIPES[g.recipe], g.clock * run, g.boost), run ? sinks * SINK_POWER + other : 0);
/** The most power that it needs at once, when no machine waits. */
export const mostPower = (piece: Pick<Piece, "machines" | "sinks" | "other">, run = 1) =>
  piecePower({ ...piece, machines: piece.machines.map((g) => ({ ...g, efficiency: 1 })) }, run);
/** The Power Shards that all its machines need. run is how fast it works: 1 is the speed of the blueprint. The extractors of a well need none, because its pressurizer has them. */
export const pieceShards = ({ machines }: Pick<Piece, "machines">, run = 1) =>
  machines.reduce((sum, g) => sum + (RECIPES[g.recipe].machine === "FrackingExtractor" ? 0 : g.count * shardsFor(g.clock * run)), 0);
