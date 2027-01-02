// Works out how many copies of each factory a plan needs, and what each connection carries.
import type { Piece } from "./piece.js";
import { isFluid, sinkPoints } from "../items/recipes.js";

export interface Output {
  item: string;
  /** In a minute. */
  rate: number;
  /** As much as the limits of the plan permit, after all outputs without this have their part. If no limit holds it back, it is rate. */
  most?: boolean;
}
export interface SolverNode {
  id: string;
  piece: Pick<Piece, "net"> & Partial<Pick<Piece, "ports">>;
  /** The most copies. Without it, the plan takes as many as it needs. */
  limit?: number;
  /**
   * How much it does in any case, if the limits and the other outputs permit it. What nobody needs of that is left over, and no other node makes more to
   * use it.
   */
  least?: number;
  /** Without a limit: the outputs with a free size behind it grow until it does this much. It can do more. */
  size?: number;
  /**
   * How much one copy does at the clock speed that a person set: 2 for 200%. If no limit holds the outputs with most behind it back, they get
   * the size where all copies of it are at that speed: at least one, and as many whole copies as are the nearest to what one copy of the ends needs.
   */
  full?: number;
  /** What must be left of an item after the connections took their part, in a minute. */
  output?: Output;
  /** Items that also come from outside if the connections do not bring enough, such as fresh water beside water that goes around. */
  open?: string[];
  /**
   * Items that stop it when they have no place to go, because it makes something else too. If the outputs permit, it makes no more of them than its
   * connections take: a refinery does not grow for its byproduct if another node can bring the rest of that.
   */
  stuck?: string[];
}
export interface Link {
  id: string;
  from: string;
  to: string;
  item: string;
  /** What it brings goes in before the rest, such as water that comes back. */
  first?: boolean;
}
/** The most of an item that some connections carry together, such as all that comes into a part of the factory. */
export interface Cap {
  id: string;
  /** In a minute. Infinity if there is no most, only a least. */
  rate: number;
  /** What goes through in any case, as least of a node. */
  least?: number;
  /** The connections, by their ids. One that is here twice counts twice, as its items go through the cap two times. */
  links: string[];
  /** Also what these nodes take from outside the plan, or have left of the item. */
  rest?: { node: string; item: string }[];
}
/** How several sources share what one input takes: each part brings the same share of it, also when the input takes more. */
export interface Mix {
  /** The connections of each part, by their ids, and its share: 0.25 is a quarter. All shares together are 1. */
  parts: { links: string[]; share: number }[];
}
export interface Solution {
  /** How much of each factory works: 1.5 is one and a half copies. */
  runs: Record<string, number>;
  /** What each connection carries in a minute. */
  flows: Record<string, number>;
  /** What each factory takes from outside the plan. */
  needs: Record<string, Record<string, number>>;
  /** What is left of each item that a factory makes. */
  spare: Record<string, Record<string, number>>;
  /** The part of each output that the plan makes: 1 is all of it. */
  reached: Record<string, number>;
  /** For each output with most that a limit holds back: how much it makes in a minute. */
  most: Record<string, number>;
  /** For each output with a free size: the node or the cap whose clock speed or limit decides it. Without one, it makes its rate. */
  grown: Record<string, string>;
}

const EPS = 1e-9;

/** The rows of a linear program with a slack variable for each, as the simplex method has them, with the rule of Bland, so that it always ends. */
class Table {
  private readonly rows: Float64Array[];
  /** The variable that each row is for. All others are 0. */
  private readonly base: number[];
  /** The number of variables, also with the slack variables. The limit of each row comes after them. */
  private readonly size: number;

  constructor(
    rows: number[][],
    limits: number[],
    private readonly count: number,
  ) {
    this.size = count + rows.length;
    this.rows = rows.map((values, i) => {
      const row = this.withSlack(values);
      row[count + i] = 1;
      row[this.size] = limits[i];
      return row;
    });
    this.base = rows.map((_, i) => count + i);
  }
  withSlack(values: number[]): Float64Array {
    const row = new Float64Array(this.size + 1);
    row.set(values);
    return row;
  }
  valueOf(variable: number): number {
    const i = this.base.indexOf(variable);
    return i < 0 ? 0 : Math.max(0, this.rows[i][this.size]);
  }
  values(): number[] {
    const x = Array<number>(this.count).fill(0);
    this.base.forEach((b, i) => b < this.count && (x[b] = Math.max(0, this.rows[i][this.size])));
    return x;
  }
  /** An objective that is only this variable, as it is with the values of now. */
  only(variable: number): Float64Array {
    const i = this.base.indexOf(variable),
      z = i < 0 ? this.withSlack([]) : this.rows[i].map((v) => -v);
    z[variable] = i < 0 ? 1 : 0;
    return z;
  }
  /** Make an objective as large as possible. It is one of all, and those keep up with the table. It is false if nothing limits it. */
  climb(z: Float64Array, all: Float64Array[], fixed = new Set<number>()): boolean {
    const { rows, base, size } = this;
    for (let turns = 0; turns < 20000; turns++) {
      let c = 0;
      while (c < size && !(z[c] > 1e-7 && !fixed.has(c))) c++;
      if (c === size) break;
      let r = -1,
        best = Infinity;
      for (let i = 0; i < rows.length; i++) {
        if (rows[i][c] < EPS) continue;
        const q = rows[i][size] / rows[i][c];
        if (q < best - EPS || (q < best + EPS && base[i] < base[r])) [best, r] = [Math.min(best, q), i];
      }
      if (r < 0) return false;
      this.pivot(r, c, all);
    }
    return true;
  }
  private pivot(r: number, c: number, objectives: Float64Array[]) {
    const own = this.rows[r],
      p = own[c],
      /** Most of a row is 0, and that part changes nothing in the others. */
      used: number[] = [];
    for (let j = 0; j < own.length; j++) {
      if (own[j] === 0) continue;
      own[j] /= p;
      used.push(j);
    }
    for (const rows of [this.rows, objectives])
      for (const row of rows) {
        const f = row[c];
        if (row === own || Math.abs(f) < EPS) continue;
        for (const j of used) row[j] -= f * own[j];
        row[c] = 0;
      }
    this.base[r] = c;
  }
}

/**
 * Find x ≥ 0 with rows · x ≤ limits that makes the first objective as large as possible, then the second without a loss in the first, and so on.
 * All limits are 0 or more, thus x = 0 is a start.
 */
export function maximize(objectives: number[][], rows: number[][], limits: number[]): number[] {
  const table = new Table(rows, limits, objectives[0].length),
    all = objectives.map((values) => table.withSlack(values)),
    fixed = new Set<number>();
  for (const z of all) {
    if (!table.climb(z, all, fixed)) throw new Error("The plan has no limit.");
    // A variable that would make this objective smaller stays at 0 for the next ones.
    z.forEach((v, j) => j < z.length - 1 && v < -1e-7 && fixed.add(j));
  }
  return table.values();
}
/**
 * How large each of these variables can be, if only that one counts. Without a limit, it is Infinity. Each one goes on from where the one before it
 * ended, and that takes much less time than to start again from 0.
 */
export function largest(variables: number[], rows: number[][], limits: number[], count: number): number[] {
  const table = new Table(rows, limits, count);
  return variables.map((v) => {
    const z = table.only(v);
    return table.climb(z, [z]) ? table.valueOf(v) : Infinity;
  });
}

/** All nodes that come after some, and themselves. */
function behind(ids: string[], links: Link[]) {
  const found = new Set(ids);
  for (const at of found) for (const l of links) if (l.from === at) found.add(l.to);
  return found;
}

/** How much goes through a cap in a minute. */
export const throughCap = ({ links, rest = [] }: Cap, { flows, needs, spare }: Pick<Solution, "flows" | "needs" | "spare">) =>
  links.reduce((sum, id) => sum + (flows[id] ?? 0), 0) + rest.reduce((sum, { node, item }) => sum + (needs[node]?.[item] ?? spare[node]?.[item] ?? 0), 0);

/**
 * If the plan has outputs, it makes as much of them as its limits permit, with the fewest copies. If it has no output, all copies with a limit
 * run as fast as the others can keep up. An input with a connection takes all from its connections. An input without one takes it from outside.
 * A connection to an AWESOME Sink carries only what is left when all others have their part. Thus a sink changes nothing else in the plan.
 * A mix is always kept, also if the plan then makes less.
 * An output with most that no limit holds back has a free size: it is rate, or more if a node before it is then full. A node with a limit can be
 * such a node too, if others make the same item without a limit. A cap works as a limit: the plan never passes it, and uses all of it if it can.
 * What a node or a cap does at least comes after the outputs with a rate, and before those with most.
 * last has lists of connections, by their ids, that carry only what the others can't bring, such as the inputs of a Priority Merger with a low
 * priority. The first list carries the least. The size of the outputs does not depend on it.
 */
export function solve(nodes: SolverNode[], links: Link[], caps: Cap[] = [], mixes: Mix[] = [], last: string[][] = []): Solution {
  const floors = nodes.some((s) => s.least) || caps.some((c) => c.least),
    // The sizes follow from what the outputs need. What a node does at least would hide that it is not in use yet.
    base = solveOnce(nodes, links, caps, mixes, [], false),
    /** The outputs with most whose size is free. */
    open = new Set(nodes.filter((s) => s.output?.most && base.reached[s.id] !== undefined && base.most[s.id] === undefined).map((s) => s.id)),
    /** How many times its rate each output is, and the node that decides this. */
    sizes = new Map<string, number>(),
    grown: Record<string, string> = {},
    drivers: { id: string; limit?: number; full?: number; after: Set<string>; used: (s: Solution) => number }[] = [
      ...nodes
        .filter((s) => s.limit ?? s.size ?? s.full)
        .map(({ id, size, limit = size, full }) => ({ id, limit, full, after: behind([id], links), used: (s: Solution) => s.runs[id] })),
      ...caps
        .map((c) => ({ ...c, rate: c.rate < Infinity ? c.rate : (c.least ?? 0) }))
        .filter((c) => c.rate > 0)
        .map((c) => ({
          id: c.id,
          limit: c.rate,
          after: behind([...links.filter((l) => c.links.includes(l.id)).map((l) => l.to), ...(c.rest ?? []).map((q) => q.node)], links),
          used: (s: Solution) => throughCap(c, s),
        })),
    ],
    sized = (twice: string[] = [], last?: string[][], floors = false) =>
      solveOnce(
        nodes.map((s) => {
          const by = (sizes.get(s.id) ?? 1) * (twice.includes(s.id) ? 2 : 1);
          return by === 1 ? s : { ...s, output: { ...s.output!, rate: s.output!.rate * by } };
        }),
        links,
        caps,
        mixes,
        last,
        floors,
      );
  let now = base;
  // The node that needs the largest size decides first. The outputs that it does not reach are left for the others.
  while (open.size) {
    const double = new Map<string, Solution>();
    let best: { by: number; ends: Map<string, string>; goal: number; used: (s: Solution) => number } | undefined;
    for (const { id, full, limit, after, used } of drivers) {
      const run = used(now),
        ends = [...open].filter((e) => after.has(e)),
        key = ends.join(" ");
      if (!ends.length || !(run > 1e-6)) continue;
      let by = 1,
        goal = run;
      // All of a limit can be in use although others make more of the same. Then the size stays.
      if (limit === undefined || run < limit - 1e-6) {
        // A part of the run can be for outputs with a size of their own, thus only what the free ones add counts.
        if (!double.has(key)) double.set(key, sized(ends));
        const more = used(double.get(key)!) - run,
          to = (output: number) => 1 + (output - run) / more;
        if (more < 1e-6) continue;
        // The whole copies that are the nearest to what is needed, thus a small change of the speed does not double the plan.
        by = to((goal = limit ?? Math.max(1, Math.floor(run / full! + 0.5 + 1e-6)) * full!));
        if (by < 0.5 - 1e-6) by = to((goal = Math.ceil(run / full! - 1e-6) * full!));
      }
      if (by > (best?.by ?? 0) + 1e-6) best = { by, ends: new Map(ends.map((e) => [e, id])), goal, used };
      // Two that need the same size decide together, thus their order changes nothing.
      else if (best && by > best.by - 1e-6) for (const e of ends) if (!best.ends.has(e)) best.ends.set(e, id);
    }
    if (!best) break;
    for (const [e, id] of best.ends) {
      open.delete(e);
      grown[e] = id;
    }
    if (Math.abs(best.by - 1) < 1e-6) continue;
    // With a byproduct or a second source, what the node does is not in proportion to the size. Then the next size follows from the last two.
    let [before, by] = [1, best.by],
      run = best.used(now);
    for (let turn = 0; turn < 10; turn++) {
      const old = now;
      for (const e of best.ends.keys()) sizes.set(e, by);
      now = sized();
      const next = best.used(now),
        left = best.goal - next;
      // Something else can hold it back. Then a larger end is no help, and the size before this one stays.
      if (turn && Math.abs(left) > Math.abs(best.goal - run) - 1e-9) {
        for (const e of best.ends.keys()) sizes.set(e, before);
        now = old;
        break;
      }
      if (Math.abs(left) < 1e-6 * (1 + best.goal) || Math.abs(next - run) < 1e-9) break;
      const size = by + (left * (by - before)) / (next - run);
      if (!(size > 0)) break;
      [before, by, run] = [by, size, next];
    }
  }
  return { ...(last.length || floors ? sized([], last, floors) : now), grown };
}
function solveOnce(nodes: SolverNode[], links: Link[], caps: Cap[], mixes: Mix[], last: string[][] = [], floors = false): Solution {
  const outputs = nodes.filter((s) => s.output && s.output.rate > 0 && (s.piece.net[s.output.item] ?? 0) > 0),
    at = new Map(nodes.map((s, i) => [s.id, i])),
    good = links.filter((l) => {
      const [a, b] = [nodes[at.get(l.from) ?? -1], nodes[at.get(l.to) ?? -1]];
      return a && b && a.piece.net[l.item] > 0 && b.piece.net[l.item] < 0;
    }),
    S = nodes.length,
    L = good.length,
    // The two after the outputs are the part that all outputs reach, and how many times the rate all outputs with most make.
    all = S + L + outputs.length,
    /** What is done at least, by the place of its part in a row. The unit is all of it. */
    lows = floors ? [...nodes, ...caps].filter((q) => q.least) : [],
    lowAt = (q: SolverNode | Cap) => {
      const k = lows.indexOf(q);
      return k < 0 ? undefined : all + 2 + k;
    },
    n = all + 2 + lows.length,
    rows: number[][] = [],
    limits: number[] = [],
    row = (limit: number, ...v: [index: number, value: number][]) => {
      const r = Array<number>(n).fill(0);
      for (const [i, q] of v) r[i] += q;
      rows.push(r);
      limits.push(limit);
    };
  nodes.forEach((s, i) => {
    if (s.limit !== undefined) row(s.limit, [i, 1]);
    const low = lowAt(s);
    if (low !== undefined) row(0, [i, -1], [low, s.least!]);
    for (const [item, rate] of Object.entries(s.piece.net)) {
      const joined = good.flatMap((l, k): [number, number][] => ((rate > 0 ? l.from : l.to) === s.id && l.item === item ? [[S + k, 1]] : []));
      if (rate > 0) {
        const g = outputs.findIndex((q) => q === s && q.output!.item === item);
        // The unit of an output is the whole output.
        if (joined.length || g >= 0) row(0, [i, -rate], ...joined, ...(g >= 0 ? [[S + L + g, s.output!.rate] as [number, number]] : []));
      } else if (joined.length) {
        row(0, [i, rate], ...joined);
        if (!s.open?.includes(item)) row(0, [i, -rate], ...joined.map(([k]): [number, number] => [k, -1]));
      }
    }
  });
  for (const cap of caps) {
    const { rate, links: ids, rest = [] } = cap,
      low = lowAt(cap),
      through = [
        ...good.flatMap((l, k): [number, number][] => (ids.includes(l.id) ? [[S + k, ids.filter((id) => id === l.id).length]] : [])),
        ...rest.flatMap(({ node, item }): [number, number][] => {
          const net = nodes[at.get(node) ?? -1]?.piece.net[item] ?? 0;
          if (!net) return [];
          return [[at.get(node)!, Math.abs(net)], ...good.flatMap((l, k): [number, number][] => ((net > 0 ? l.from : l.to) === node && l.item === item ? [[S + k, -1]] : []))];
        }),
      ];
    if (rate < Infinity) row(rate, ...through);
    if (low !== undefined) row(0, ...through.map(([i, v]): [number, number] => [i, -v]), [low, cap.least!]);
  }
  for (const low of lows) row(1, [lowAt(low)!, 1]);
  for (const { parts } of mixes) {
    const all = parts.flatMap((p) => p.links);
    // Each part is exactly its share of all of them: not more, and not less.
    for (const { links: ids, share } of parts)
      for (const sign of [1, -1]) row(0, ...good.flatMap((l, k): [number, number][] => (all.includes(l.id) ? [[S + k, sign * (+ids.includes(l.id) - share)]] : [])));
  }
  const one = (...at: number[]) => {
      const v = Array<number>(n).fill(0);
      for (const i of at) v[i] = 1;
      return v;
    },
    /** The most that there can be of each output. Without a limit, it is Infinity. */
    tops =
      // One alone shares with nobody.
      outputs.length < 2 && !outputs.some((s) => s.output!.most)
        ? outputs.map(() => Infinity)
        : largest(
            outputs.map((_, g) => S + L + g),
            rows,
            limits,
            n,
          ),
    free = outputs.map((s, g) => !!s.output!.most && tops[g] < Infinity);
  outputs.forEach((_, g) => {
    if (!free[g]) row(1, [S + L + g, 1]);
    // One that is not possible at all, such as after a loop without a source, is no reason to make nothing of the others.
    if (tops[g] > 1e-6) row(0, [all + +free[g], 1], [S + L + g, -1]);
  });
  for (const most of [false, true]) if (!outputs.some((_, g) => free[g] === most && tops[g] > 1e-6)) row(0, [all + +most, 1]);
  // Outputs that need the same limited item share it: first all of them reach the same part, and then each one what it can.
  const shared = one(),
    first = one(...outputs.flatMap((_, g) => (free[g] ? [] : [S + L + g]))),
    fewest = Array<number>(n).fill(0),
    // A person who sets a limit wants that node in use, thus it comes before others that bring the same to the same place.
    others = Array<number>(n).fill(0),
    unused = Array<number>(n).fill(0),
    // Of two that need as many copies, the one with a number of a person is in use, and the faster one of several. An output already says what its own node does.
    numbered = nodes.map((s) => (s.output ? 0 : (s.full ?? +(s.limit !== undefined)))),
    // The connections come before the outside.
    most = Array<number>(n).fill(0);
  good.forEach((l, k) => nodes[at.get(l.to)!].open?.includes(l.item) && (most[S + k] = 1));
  good.forEach((l, k) => l.first && (most[S + k] = 1));
  const limited = (l: Link) => !!nodes[at.get(l.from)!].limit || caps.some((c) => c.links.includes(l.id));
  good.forEach((l, k) => !l.first && !limited(l) && good.some((q) => q.to === l.to && q.item === l.item && limited(q)) && (others[S + k] = -1));
  nodes.forEach((s, i) => {
    fewest[i] = -1;
    if (!outputs.length && s.limit) first[i] = 1 / s.limit;
  });
  for (const [i, { id, piece, stuck = [] }] of nodes.entries())
    for (const item of stuck) {
      unused[i] -= Math.max(0, piece.net[item] ?? 0);
      good.forEach((l, k) => l.from === id && l.item === item && (unused[S + k] += 1));
    }
  if (outputs.length > 1 && !free.every(Boolean)) shared[all] = 1;
  // Then the outputs with most, in the same way.
  const after = free.some(Boolean) ? [one(all + 1), one(...outputs.flatMap((_, g) => (free[g] ? [S + L + g] : [])))] : [],
    least = last.map((ids) => {
      const v = Array<number>(n).fill(0);
      good.forEach((l, k) => ids.includes(l.id) && (v[S + k] = -1));
      return v;
    }),
    x = S
      ? maximize(
          [
            shared,
            first,
            ...(lows.length ? [one(...lows.map((q) => lowAt(q)!))] : []),
            ...after,
            ...(unused.some(Boolean) ? [unused] : []),
            ...least,
            ...(others.some(Boolean) ? [others] : []),
            fewest,
            ...(numbered.some(Boolean) ? [[...numbered, ...Array<number>(n - S).fill(0)]] : []),
            most,
          ],
          rows,
          limits,
        )
      : [],
    out: Solution = { runs: {}, flows: {}, needs: {}, spare: {}, reached: {}, most: {}, grown: {} };
  good.forEach((l, k) => (out.flows[l.id] = x[S + k]));
  outputs.forEach((s, g) => {
    out.reached[s.id] = free[g] ? 1 : x[S + L + g];
    if (free[g]) out.most[s.id] = x[S + L + g] * s.output!.rate;
  });
  nodes.forEach((s, i) => {
    out.runs[s.id] = x[i];
    out.needs[s.id] = {};
    out.spare[s.id] = {};
    for (const [item, rate] of Object.entries(s.piece.net)) {
      const moved = good.reduce((sum, l) => sum + ((rate > 0 ? l.from : l.to) === s.id && l.item === item ? out.flows[l.id] : 0), 0),
        rest = Math.abs(rate) * x[i] - moved;
      if (rest > 1e-6) out[rate > 0 ? "spare" : "needs"][s.id][item] = rest;
    }
  });
  // What is left goes to the sinks. Two sinks for the same item share it.
  const sinks = links.filter((l) => nodes[at.get(l.to) ?? -1]?.piece.ports?.some((p) => p.sink && (p.stores ? !isFluid(l.item) : sinkPoints(l.item))));
  for (const s of nodes)
    for (const [item, rest] of Object.entries(out.spare[s.id])) {
      const own = sinks.filter((l) => l.from === s.id && l.item === item);
      if (!own.length) continue;
      for (const l of own) {
        out.flows[l.id] = rest / own.length;
        out.runs[l.to] ||= 1;
      }
      delete out.spare[s.id][item];
    }
  return out;
}

/** An output that a network does not reach, because some nodes need more copies than their limits permit. */
export interface Shortfall {
  /** The node with the output. */
  id: string;
  /** The nodes and the caps that hold it back, with how much of each the whole output needs. It can be the node itself. For a cap, run is what goes through it in a minute. */
  by: { id: string; run: number }[];
}
/** Which limits hold the outputs back, and what they would have to be. solution is what solve gives for the same plan. An output that fails without a limit is not in the list. */
export function shortfalls(nodes: SolverNode[], links: Link[], { reached }: Pick<Solution, "reached">, caps: Cap[] = [], mixes: Mix[] = []): Shortfall[] {
  const short = nodes.filter((s) => reached[s.id] < 0.999);
  if (!short.length || !(caps.length || nodes.some((s) => s.limit !== undefined))) return [];
  const all = solve(
      nodes.map((s) => ({ ...s, limit: undefined, least: undefined, output: s.output?.most ? undefined : s.output })),
      links,
      [],
      mixes,
    ),
    passes = (run: number, limit: number) => run > limit * (1 + 1e-6) + 1e-9,
    tight = [
      ...nodes.filter((s) => s.limit !== undefined && passes(all.runs[s.id], s.limit)).map((s) => ({ id: s.id, run: all.runs[s.id], at: [s.id] })),
      ...caps
        .map((c) => ({
          id: c.id,
          rate: c.rate,
          run: throughCap(c, all),
          at: [...links.filter((l) => c.links.includes(l.id)).map((l) => l.to), ...(c.rest ?? []).map((q) => q.node)],
        }))
        // A sum of many connections is not as exact.
        .filter((c) => passes(c.run, c.rate * (1 + 1e-5))),
    ];
  return short.flatMap(({ id }) => {
    // All that feeds it, directly or through others.
    const before = new Set([id]);
    for (const at of before) for (const l of links) if (l.to === at) before.add(l.from);
    const by = tight.filter((s) => s.at.some((q) => before.has(q))).map(({ id, run }) => ({ id, run }));
    return by.length ? [{ id, by }] : [];
  });
}

/**
 * The copies to build for a run, and the speed of each. clock is the highest speed that they may have: with 2 for 200%, half as many are enough.
 * have is how many copies there are: all of them work, and share the run. The solution of a Network has this for each of its nodes (copies).
 */
export function copiesOf(run: number, { clock = 1, have }: { clock?: number; have?: number } = {}) {
  const whole = (n: number) => Math.max(0, Math.ceil(n - 1e-6)),
    copies = have === undefined || !whole(run) ? whole(run / clock) : Math.max(1, whole(have));
  return { copies, speed: copies ? Math.min(clock, run / copies) : 0 };
}
