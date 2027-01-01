// What the machines of a factory really do. A machine waits if it gets too few parts, and it stops at times if its product has no place to go.
import type { BuildingData, End } from "../factory/building-data.js";
import { isOut, isSink, isWorker, joints, keyOf, passes, recipeOf } from "./joined.js";
import { RECIPES, isFluid, isGenerator, ratesOf, sinkPoints } from "../items/recipes.js";

export interface Limit {
  /** The part of the time that the machine works, from 0 to 1. The game shows it in percent. */
  efficiency: number;
  /** The item that it waits for, or the one that has no place to go. */
  item: string;
  waits: boolean;
}
export interface Balance {
  /** The machines that work less than their clock speed permits, by their id. */
  limits: Map<string, Limit>;
  /** What goes to the AWESOME Sinks of the factory in a minute. */
  sunk: Record<string, number>;
}

/** A difference that comes only from the digits of a clock speed. */
const SAME = 1e-3;
const ROUNDS = 500;

/** The belts or the pipes that are joined to each other. */
interface Net {
  /** Something can come from outside, or leave. */
  inlet: boolean;
  outlet: boolean;
  sink: boolean;
}
interface Side {
  id: string;
  /** How much of the item it moves in a minute at its clock speed. */
  rate: number;
}

/**
 * Only an item that the factory makes and also uses or sinks can limit a machine: what comes from outside is always enough, and what leaves always
 * has a place. Machines that wait for the same item share it.
 *
 * isPort tells if the free arm of a pipeline junction is an opening of the factory.
 */
export function balanceOf(buildings: BuildingData[], isPort: (b: BuildingData, e: End) => boolean): Balance {
  const byId = new Map(buildings.map((b) => [b.id, b])),
    joined = joints(buildings),
    netOf = new Map<string, Net>();
  for (const start of buildings) {
    if (netOf.has(start.id) || !passes(start)) continue;
    const net: Net = { inlet: false, outlet: false, sink: false },
      found = new Set([start]);
    for (const b of found) {
      netOf.set(b.id, net);
      const ends = b.ends ?? [],
        isFree = (e: End) => !joined.has(keyOf(b.id, e.name));
      if (/^(StorageContainer|PipeStorageTank|IndustrialTank)/.test(b.type)) {
        // The player fills or empties a container that has a belt at one side only.
        const known = ends.filter((e) => !isFree(e));
        if (known.some((e) => e.pipe) || !known.some((e) => isOut(b, e))) net.outlet = true;
        if (known.some((e) => e.pipe) || !known.some((e) => !isOut(b, e))) net.inlet = true;
      }
      for (const e of ends) {
        const to = joined.get(keyOf(b.id, e.name)),
          other = to && byId.get(to[0]);
        if (!other) {
          if (e.pipe) {
            if (!/^PipelineJunction/.test(b.type) ? /^Pipeline/.test(b.type) : isPort(b, e)) net.inlet = net.outlet = true;
          } else if (isOut(b, e) ? /^ConveyorBelt|^ConveyorLift|Merger/.test(b.type) : /^ConveyorBelt|^ConveyorLift|Splitter/.test(b.type))
            net[isOut(b, e) ? "outlet" : "inlet"] = true;
        } else if (passes(other)) found.add(other);
        else if (isSink(other)) net.sink = true;
        else if (isGenerator(other.type) && !isWorker(other)) net.outlet = true;
        else if (!isWorker(other)) net.inlet = net.outlet = true;
      }
    }
  }

  // For each item: the nets that have it, with the machines at them.
  interface Pool extends Net {
    item: string;
    nets: Set<Net>;
    makers: Side[];
    users: Side[];
  }
  const sides = buildings.flatMap((b) => {
      const r = isWorker(b) ? RECIPES[recipeOf(b) ?? ""] : undefined;
      if (!r) return [];
      const rates = ratesOf(r, b.clock, b.boost);
      return [true, false].flatMap((out) =>
        rates[out ? "out" : "in"].map(([item, rate]) => ({
          id: b.id,
          out,
          item,
          rate,
          nets: new Set(
            (b.ends ?? []).flatMap((e) => {
              const to = e.pipe === isFluid(item) && isOut(b, e) === out ? joined.get(keyOf(b.id, e.name)) : undefined;
              return (to && netOf.get(to[0])) ?? [];
            }),
          ),
        })),
      );
    }),
    pools: Pool[] = [];
  for (const item of new Set(sides.map((s) => s.item))) {
    const mine = sides.filter((s) => s.item === item),
      carry = new Set(mine.flatMap((s) => (s.out ? [...s.nets] : [])));
    let own: Pool[] = [...carry].map((net) => ({ ...net, item, nets: new Set([net]), makers: [], users: [] }));
    for (const s of mine) {
      const at = own.filter((p) => [...s.nets].some((n) => p.nets.has(n)));
      if (!at.length) continue;
      // A machine that has the item from two nets joins them.
      const [pool, ...more] = at;
      for (const p of more) {
        for (const n of p.nets) pool.nets.add(n);
        for (const k of ["inlet", "outlet", "sink"] as const) pool[k] ||= p[k];
        pool.makers.push(...p.makers);
        pool.users.push(...p.users);
      }
      own = own.filter((p) => !more.includes(p));
      pool[s.out ? "makers" : "users"].push(s);
    }
    pools.push(...own.filter((p) => p.users.length || p.sink));
  }

  const limits = new Map<string, Limit>(),
    efficiency = (s: Side) => limits.get(s.id)?.efficiency ?? 1,
    total = (list: Side[]) => list.reduce((sum, s) => sum + s.rate * efficiency(s), 0),
    /** Slow down the fastest of these machines, until all of them together move only this much. */
    slow = (list: Side[], to: number, item: string, waits: boolean) => {
      const order = [...list].sort((a, b) => efficiency(a) - efficiency(b));
      let left = to,
        rate = order.reduce((sum, s) => sum + s.rate, 0),
        level = 0;
      for (const s of order) {
        level = left / rate;
        if (level <= efficiency(s)) break;
        left -= s.rate * efficiency(s);
        rate -= s.rate;
      }
      for (const s of list) if (efficiency(s) > level) limits.set(s.id, { efficiency: level < 1e-4 ? 0 : level, item, waits });
    };
  for (let round = 0, more = true; more && round < ROUNDS; round++) {
    more = false;
    for (const p of pools) {
      const [made, used] = [total(p.makers), total(p.users)];
      if (Math.abs(made - used) <= SAME * Math.max(made, used)) continue;
      if (made < used ? p.inlet : p.outlet || (p.sink && sinkPoints(p.item))) continue;
      if (made < used) slow(p.users, made, p.item, true);
      else slow(p.makers, used, p.item, false);
      more = true;
    }
  }
  const sunk: Record<string, number> = {};
  for (const p of pools) {
    const rest = total(p.makers) - total(p.users);
    if (p.sink && !p.outlet && sinkPoints(p.item) && rest > SAME * total(p.makers)) sunk[p.item] = (sunk[p.item] ?? 0) + rest;
  }
  return { limits, sunk };
}
