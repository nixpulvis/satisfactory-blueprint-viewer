// The lanes of a blueprint: the belts and the pipes that go straight through it from an opening. A row of copies joins them from one copy to
// the next. And how much goes through each belt, lift and pipe.
import { connectorsOf } from "../blueprint/connectors.js";
import type { Blueprint, Building } from "../blueprint/read.js";
import type { Vec3 } from "../model/index.js";
import { isJoint, isLine, isOut, isOutAt, isWorker, joints, keyOf, passes, recipeOf, type Place } from "./joined.js";
import { endAt, place, readPiece, type Piece, type Port } from "./piece.js";
import { RECIPES, isFluid, ratesOf } from "./recipes.js";

export interface Lane {
  port: Port;
  /** The exact place of its opening. A port that is a splitter without a belt has only its middle. */
  at: Vec3;
  /** The ids of the belts, the lifts and the pipes in it. All of them need the same mark, because in a row they carry what the other copies use. */
  lines: Set<string>;
  /** The ids of its splitters, mergers and junctions. */
  joints: Set<string>;
  /** Where it can go on to the next copy of a row: the free end behind its last splitter, merger or junction. */
  next?: Vec3;
}

/** The end at the other side of a line or a joint, straight through it. */
function across(b: Building, name: string): string | undefined {
  if (isLine(b)) return name.slice(0, -1) + (name.endsWith("0") ? 1 : 0);
  const all = connectorsOf(b.type),
    from = all.find((c) => c.name === name);
  return from && all.find((c) => c.way.every((v, i) => Math.abs(v + from.way[i]) < 0.01))?.name;
}
/** The place of an end of a building in the blueprint. */
export function placeOf(b: Building, name: string): Vec3 {
  if (isLine(b)) return endAt(b, { name, pipe: false });
  return place(connectorsOf(b.type).find((c) => c.name === name)?.at ?? [0, 0, 0], b);
}

/**
 * The belts and the pipes that go straight through a blueprint, one lane for each opening.
 * @deprecated Use `Factory.fromBlueprint(blueprint).analysis.lanes`.
 */
export function lanesOf(blueprint: Blueprint, ports = readPiece(blueprint).ports): Lane[] {
  const byId = new Map(blueprint.buildings.map((b) => [b.id, b])),
    /** What an end joins. A file can say it at one of the two only. */
    joined = joints(blueprint.buildings);
  return ports.map((port) => {
    const lines = new Set<string>(),
      among = new Set<string>(),
      seen = new Set<string>();
    let [id, end] = port.end,
      next: Vec3 | undefined;
    for (;;) {
      const b = byId.get(id)!;
      if (seen.has(id) || !(isLine(b) || isJoint(b))) break;
      seen.add(id);
      (isLine(b) ? lines : among).add(id);
      const far = across(b, end);
      if (!far) break;
      const to = joined.get(id + "\n" + far);
      if (!to) {
        next = placeOf(b, far);
        break;
      }
      [id, end] = to;
    }
    return { port, at: placeOf(byId.get(port.end[0])!, port.end[1]), lines, joints: among, ...(next && { next }) };
  });
}

/** Finds the items that can come to a belt, a pipe or a joint, from all that it is joined with. free has the item at each opening. */
function sourcesIn(byId: Map<string, Building>, joined: Map<string, Place>, free: Map<string, string | undefined>) {
  return (start: string) => {
    const found = new Set<string>(),
      seen = new Set([start]);
    for (const id of seen) {
      const b = byId.get(id)!;
      if (!passes(b)) continue;
      for (const e of b.ends ?? []) {
        if (!e.pipe && isOut(b, e)) continue;
        const k = keyOf(id, e.name),
          to = joined.get(k),
          item = free.get(k),
          other = to && byId.get(to[0]);
        if (item) found.add(item);
        if (!other) continue;
        if (passes(other)) seen.add(other.id);
        else if (isWorker(other) && isOutAt(other, to[1])) for (const [i] of RECIPES[recipeOf(other) ?? ""]?.out ?? []) if (isFluid(i) === e.pipe) found.add(i);
      }
    }
    return found;
  };
}

/** The items on each belt, lift and pipe, by the id of the building. More than one can be on the same belt. itemAt tells what comes in at a port. */
export function itemsOf(blueprint: Blueprint, itemAt: (port: Port) => string | undefined, { ports } = readPiece(blueprint)): Map<string, string[]> {
  const byId = new Map(blueprint.buildings.map((b) => [b.id, b])),
    sources = sourcesIn(byId, joints(blueprint.buildings), new Map(ports.filter((p) => !p.out).map((p) => [keyOf(...p.end), itemAt(p)])));
  return new Map(blueprint.buildings.filter(isLine).map((b) => [b.id, [...sources(b.id)]]));
}

const round = (v: number) => Math.round(v * 1e3) / 1e3 || 0;

/**
 * How much goes through each belt, lift and pipe in a minute, by the id of the building. In a pipe, a number below 0 goes against its path.
 * What flows in at a splitter or a junction flows out of it again, so the machines and the free ends give all numbers. A line is not in the
 * list if that is not enough, such as in a loop.
 *
 * itemAt tells what comes in at a port. It is only needed for a machine with more than one belt, because the file does not say which item is on which.
 * @deprecated Use `ratesWith` of the `analysis` of a `Factory`.
 */
export const flowsOf = (blueprint: Blueprint, itemAt: (port: Port) => string | undefined = () => undefined, piece = readPiece(blueprint)): Map<string, number> =>
  traceOf(blueprint, itemAt, piece).flows;

/** The flow at one place where a belt or a pipe joins a building. */
export interface Branch {
  /** The name of the end, as in the file. */
  end: string;
  out: boolean;
  /** Items or m³ in a minute. It is not there if the machines do not tell. */
  perMinute?: number;
  pipe: boolean;
  /** The items that can be there. */
  items: string[];
  /** Where it is on a splitter or a merger, as a person sees it who looks the way that the belt goes. */
  side?: "left" | "center" | "right";
  /** The id of the building where the belts or the pipes come from or lead to. Without it, they leave the blueprint. */
  to?: string;
}

const SIDES: Record<string, Branch["side"]> = { Output1: "center", Output2: "right", Output3: "left", Input1: "center", Input2: "right", Input3: "left" };
const ORDER = ["left", "center", "right"];

/** The flows of the lines (flowsOf), and the branches of all that is not a line or a machine, such as splitters, containers and sinks, by the id of the building. */
export function traceOf(blueprint: Blueprint, itemAt: (port: Port) => string | undefined, { ports, limits }: Pick<Piece, "ports" | "limits">) {
  const { buildings } = blueprint,
    byId = new Map(buildings.map((b) => [b.id, b])),
    joined = joints(buildings),
    // Each end of a line or a joint, with what comes in there. What goes out is below 0.
    into = new Map<string, number>(),
    endsOf = (b: Building) => (b.ends ?? []).map((e) => keyOf(b.id, e.name)),
    nodes = buildings.filter((b) => passes(b) && b.ends?.length),
    free = new Map(ports.map((p) => [keyOf(...p.end), itemAt(p)])),
    sources = sourcesIn(byId, joined, free);

  const known = (k: string, v: number) => {
    into.set(k, v);
    const to = joined.get(k);
    if (to && passes(byId.get(to[0])!)) into.set(to.join("\n"), -v);
  };
  for (const m of buildings) {
    const r = isWorker(m) ? RECIPES[recipeOf(m) ?? ""] : undefined;
    if (!r) continue;
    const rates = ratesOf(r, (m.clock ?? 1) * (limits.get(m.id)?.efficiency ?? 1), m.boost);
    for (const out of [false, true])
      for (const pipe of [false, true]) {
        const ends = (m.ends ?? []).filter((e) => e.pipe === pipe && isOut(m, e) === out && joined.has(keyOf(m.id, e.name))),
          items = rates[out ? "out" : "in"].filter(([i]) => isFluid(i) === pipe),
          rate = new Map(items),
          at = new Map<string, string>(),
          open = () => ends.filter((e) => !at.has(e.name)),
          left = () => items.map(([i]) => i).filter((i) => ![...at.values()].includes(i));
        if (!ends.length || !items.length) continue;
        // First the ends where only one item can come, and then the item that is left.
        if (items.length > 1 && !out) {
          const can = new Map(ends.map((e) => [e.name, sources(joined.get(keyOf(m.id, e.name))![0])]));
          for (let more = true; more;) {
            more = false;
            for (const e of open()) {
              const [item, another] = left().filter((i) => can.get(e.name)!.has(i));
              if (!item || another) continue;
              at.set(e.name, item);
              more = true;
            }
          }
        }
        for (const e of open()) at.set(e.name, left()[0] ?? items[0][0]);
        for (const e of ends) {
          const item = at.get(e.name)!,
            share = ends.filter((o) => at.get(o.name) === item).length,
            to = joined.get(keyOf(m.id, e.name))!;
          if (passes(byId.get(to[0])!)) known(to.join("\n"), ((out ? 1 : -1) * rate.get(item)!) / share);
        }
      }
  }
  // The end of a splitter that joins nothing has no flow, if it is not a port.
  for (const b of nodes) for (const k of endsOf(b)) if (!joined.has(k) && !free.has(k)) known(k, 0);
  const settle = () => {
    for (let more = true; more;) {
      more = false;
      for (const b of nodes) {
        const ends = endsOf(b),
          open = ends.filter((k) => !into.has(k));
        if (open.length !== 1) continue;
        known(open[0], 0 - ends.reduce((sum, k) => sum + (into.get(k) ?? 0), 0));
        more = true;
      }
    }
  };
  settle();
  // Belts and pipes with more than one free end, such as a lane that is open at both sides. A row grows along x: its inputs come in at the
  // start and its outputs leave at the end. Thus one free end has the flow, and the others only go to the next copy.
  const done = new Set<string>();
  for (const start of nodes) {
    if (done.has(start.id)) continue;
    const net = new Set([start]);
    for (const b of net)
      for (const e of b.ends!) {
        const to = joined.get(keyOf(b.id, e.name)),
          other = to && byId.get(to[0]);
        if (other && passes(other)) net.add(other);
      }
    let made = 0;
    const open: { k: string; fits: boolean; x: number }[] = [];
    for (const b of net) {
      done.add(b.id);
      for (const e of b.ends!) {
        const k = keyOf(b.id, e.name),
          to = joined.get(k);
        if (to && !passes(byId.get(to[0])!)) made += into.get(k) ?? 0;
        else if (!to && !into.has(k)) open.push({ k, fits: isOut(b, e), x: placeOf(b, e.name)[0] });
      }
    }
    const [, ...others] = open.map((o) => (made < 0 ? { ...o, fits: !o.fits, x: -o.x } : o)).sort((p, q) => (start.ends![0].pipe ? 0 : +q.fits - +p.fits) || q.x - p.x);
    if (!others.length) continue;
    for (const { k } of others) known(k, 0);
    settle();
  }

  const flows = new Map<string, number>();
  for (const b of nodes) {
    if (!isLine(b)) continue;
    const at = (end: string) => into.get(endsOf(b).find((k) => k.endsWith(end)) ?? ""),
      out = at("1"),
      v = at("0") ?? (out === undefined ? undefined : -out);
    // The game saves a clock speed with about seven digits.
    if (v !== undefined) flows.set(b.id, round(v));
  }

  const branches = new Map<string, Branch[]>();
  for (const b of buildings) {
    if (isLine(b) || isWorker(b)) continue;
    const list = (b.ends ?? []).flatMap((e): Branch[] => {
      const k = keyOf(b.id, e.name),
        to = joined.get(k),
        next = to && byId.get(to[0]),
        there = to && into.get(keyOf(...to)),
        v = into.get(k) ?? (there === undefined ? undefined : -there);
      // An end that joins nothing counts only if something leaves there.
      if (!next && !v) return [];
      const out = e.pipe ? (v ?? 0) < 0 : isOut(b, e),
        // What is in a splitter goes out of it, and what comes in is what the thing before it has.
        from = out ? b : next,
        items = !from
          ? [free.get(k)].flatMap((i) => i ?? [])
          : passes(from)
            ? [...sources(from.id)]
            : isWorker(from)
              ? (RECIPES[recipeOf(from) ?? ""]?.out ?? []).map(([i]) => i).filter((i) => isFluid(i) === e.pipe)
              : [],
        end = next && farEnd(next, to[1]),
        side = /^ConveyorAttachment(Splitter|Merger)/.test(b.type) && /Splitter/.test(b.type) === out ? SIDES[e.name] : undefined;
      return [{ end: e.name, out, pipe: e.pipe, items, ...(v !== undefined && { perMinute: Math.abs(round(v)) }), ...(side && { side }), ...(end && { to: end.id }) }];
    });
    if (list.length)
      branches.set(
        b.id,
        list.sort((p, q) => +p.out - +q.out || ORDER.indexOf(p.side ?? "") - ORDER.indexOf(q.side ?? "")),
      );
  }
  return { flows, branches };

  /** The first building behind a row of belts or pipes. */
  function farEnd(b: Building, name: string): Building | undefined {
    for (const seen = new Set<string>(); isLine(b);) {
      if (seen.has(b.id)) return;
      seen.add(b.id);
      const other = (b.ends ?? []).find((e) => e.name !== name),
        to = other && joined.get(keyOf(b.id, other.name)),
        next = to && byId.get(to[0]);
      if (!next) return;
      [b, name] = [next, to[1]];
    }
    return b;
  }
}
