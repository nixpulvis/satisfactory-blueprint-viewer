// Works out how many copies of each blueprint a plan needs, and what each connection carries.
import type { Piece } from "./piece.js";
import { isFluid, sinkPoints } from "./recipes.js";

export interface Goal {
  item: string;
  /** In a minute. */
  rate: number;
  /** As much as the limits of the plan permit, after all goals without this have their part. If no limit holds it back, it is rate. */
  most?: boolean;
}
export interface Stop {
  id: string;
  piece: Pick<Piece, "net"> & Partial<Pick<Piece, "ports">>;
  /** The most copies. Without it, the plan takes as many as it needs. */
  limit?: number;
  /**
   * How much it does in any case, if the limits and the other goals permit it. What nobody needs of that is left over, and no other stop makes more to
   * use it.
   */
  least?: number;
  /** Without a limit: the goals with a free size behind it grow until it does this much. It can do more. */
  size?: number;
  /**
   * How much one copy does at the clock speed that a person set: 2 for 200%. If no limit holds the goals with most behind it back, they get
   * the size where all copies of it are at that speed: at least one, and as many whole copies as are the nearest to what one copy of the ends needs.
   */
  full?: number;
  /** What must be left of an item after the connections took their part, in a minute. */
  goal?: Goal;
  /** Items that also come from outside if the connections do not bring enough, such as fresh water beside water that goes around. */
  open?: string[];
  /**
   * Items that stop it when they have no place to go, because it makes something else too. If the goals permit, it makes no more of them than its
   * connections take: a refinery does not grow for its byproduct if another stop can bring the rest of that.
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
  /** What goes through in any case, as least of a stop. */
  least?: number;
  /** The connections, by their ids. One that is here twice counts twice, as its items go through the cap two times. */
  links: string[];
  /** Also what these stops take from outside the plan, or have left of the item. */
  rest?: { stop: string; item: string }[];
}
/** How several sources share what one input takes: each part brings the same share of it, also when the input takes more. */
export interface Mix {
  /** The connections of each part, by their ids, and its share: 0.25 is a quarter. All shares together are 1. */
  parts: { links: string[]; share: number }[];
}
export interface Solution {
  /** How much of each blueprint works: 1.5 is one and a half copies. */
  runs: Record<string, number>;
  /** What each connection carries in a minute. */
  flows: Record<string, number>;
  /** What each blueprint takes from outside the plan. */
  needs: Record<string, Record<string, number>>;
  /** What is left of each item that a blueprint makes. */
  spare: Record<string, Record<string, number>>;
  /** The part of each goal that the plan makes: 1 is all of it. */
  reached: Record<string, number>;
  /** For each goal with most that a limit holds back: how much it makes in a minute. */
  most: Record<string, number>;
  /** For each goal with a free size: the stop or the cap whose clock speed or limit decides it. Without one, it makes its rate. */
  grown: Record<string, string>;
}

const EPS = 1e-9;

/**
 * Find x ≥ 0 with rows · x ≤ limits that makes the first objective as large as possible, then the second without a loss in the first, and so on.
 * All limits are 0 or more, thus x = 0 is a start. This is the simplex method, with the rule of Bland, so that it always ends.
 */
export function maximize(objectives: number[][], rows: number[][], limits: number[]): number[] {
  const n = objectives[0].length,
    m = rows.length,
    T = rows.map((r, i) => [...r, ...rows.map((_, j) => +(i === j)), limits[i]]),
    base = rows.map((_, i) => n + i),
    Z = objectives.map((o) => [...o, ...Array<number>(m + 1).fill(0)]),
    fixed = new Set<number>();
  const pivot = (r: number, c: number) => {
    const p = T[r][c];
    T[r] = T[r].map((v) => v / p);
    for (const row of [...T.filter((_, i) => i !== r), ...Z]) {
      const f = row[c];
      if (Math.abs(f) < EPS) continue;
      for (let j = 0; j < row.length; j++) row[j] -= f * T[r][j];
      row[c] = 0;
    }
    base[r] = c;
  };
  for (const z of Z) {
    for (let turns = 0; turns < 20000; turns++) {
      const c = z.findIndex((v, j) => j < n + m && v > 1e-7 && !fixed.has(j));
      if (c < 0) break;
      let r = -1,
        best = Infinity;
      for (let i = 0; i < m; i++) {
        if (T[i][c] < EPS) continue;
        const q = T[i][n + m] / T[i][c];
        if (q < best - EPS || (q < best + EPS && base[i] < base[r])) [best, r] = [Math.min(best, q), i];
      }
      if (r < 0) throw new Error("The plan has no limit.");
      pivot(r, c);
    }
    // A variable that would make this objective smaller stays at 0 for the next ones.
    z.forEach((v, j) => j < n + m && v < -1e-7 && fixed.add(j));
  }
  const x = Array<number>(n).fill(0);
  base.forEach((b, i) => b < n && (x[b] = Math.max(0, T[i][n + m])));
  return x;
}

/** All stops that come after some, and themselves. */
function behind(ids: string[], links: Link[]) {
  const found = new Set(ids);
  for (const at of found) for (const l of links) if (l.from === at) found.add(l.to);
  return found;
}

/**
 * How much goes through a cap in a minute.
 * @deprecated Use `through` of the solution of a `Network`.
 */
export const throughCap = ({ links, rest = [] }: Cap, { flows, needs, spare }: Pick<Solution, "flows" | "needs" | "spare">) =>
  links.reduce((sum, id) => sum + (flows[id] ?? 0), 0) + rest.reduce((sum, { stop, item }) => sum + (needs[stop]?.[item] ?? spare[stop]?.[item] ?? 0), 0);

/**
 * If the plan has goals, it makes as much of them as its limits permit, with the fewest copies. If it has no goal, all copies with a limit
 * run as fast as the others can keep up. An input with a connection takes all from its connections. An input without one takes it from outside.
 * A connection to an AWESOME Sink carries only what is left when all others have their part. Thus a sink changes nothing else in the plan.
 * A mix is always kept, also if the plan then makes less.
 * A goal with most that no limit holds back has a free size: it is rate, or more if a stop before it is then full. A stop with a limit can be
 * such a stop too, if others make the same item without a limit. A cap works as a limit: the plan never passes it, and uses all of it if it can.
 * What a stop or a cap does at least comes after the goals with a rate, and before those with most.
 * last has lists of connections, by their ids, that carry only what the others can't bring, such as the inputs of a Priority Merger with a low
 * priority. The first list carries the least. The size of the goals does not depend on it.
 * @deprecated Use `solve` of a `Network`.
 */
export function solve(stops: Stop[], links: Link[], caps: Cap[] = [], mixes: Mix[] = [], last: string[][] = []): Solution {
  const floors = stops.some((s) => s.least) || caps.some((c) => c.least),
    // The sizes follow from what the goals need. What a stop does at least would hide that it is not in use yet.
    base = solveOnce(stops, links, caps, mixes, [], false),
    /** The goals with most whose size is free. */
    open = new Set(stops.filter((s) => s.goal?.most && base.reached[s.id] !== undefined && base.most[s.id] === undefined).map((s) => s.id)),
    /** How many times its rate each goal is, and the stop that decides this. */
    sizes = new Map<string, number>(),
    grown: Record<string, string> = {},
    drivers: { id: string; limit?: number; full?: number; after: Set<string>; used: (s: Solution) => number }[] = [
      ...stops
        .filter((s) => s.limit ?? s.size ?? s.full)
        .map(({ id, size, limit = size, full }) => ({ id, limit, full, after: behind([id], links), used: (s: Solution) => s.runs[id] })),
      ...caps
        .map((c) => ({ ...c, rate: c.rate < Infinity ? c.rate : (c.least ?? 0) }))
        .filter((c) => c.rate > 0)
        .map((c) => ({
          id: c.id,
          limit: c.rate,
          after: behind([...links.filter((l) => c.links.includes(l.id)).map((l) => l.to), ...(c.rest ?? []).map((q) => q.stop)], links),
          used: (s: Solution) => throughCap(c, s),
        })),
    ],
    sized = (twice: string[] = [], last?: string[][], floors = false) =>
      solveOnce(
        stops.map((s) => {
          const by = (sizes.get(s.id) ?? 1) * (twice.includes(s.id) ? 2 : 1);
          return by === 1 ? s : { ...s, goal: { ...s.goal!, rate: s.goal!.rate * by } };
        }),
        links,
        caps,
        mixes,
        last,
        floors,
      );
  let now = base;
  // The stop that needs the largest size decides first. The goals that it does not reach are left for the others.
  while (open.size) {
    const double = new Map<string, Solution>();
    let best: { by: number; id: string; ends: string[] } | undefined;
    for (const { id, full, limit, after, used } of drivers) {
      const run = used(now),
        ends = [...open].filter((e) => after.has(e)),
        key = ends.join(" ");
      if (!ends.length || !(run > 1e-6)) continue;
      let by = 1;
      // All of a limit can be in use although others make more of the same. Then the size stays.
      if (limit === undefined || run < limit - 1e-6) {
        // A part of the run can be for goals with a size of their own, thus only what the free ones add counts.
        if (!double.has(key)) double.set(key, sized(ends));
        const more = used(double.get(key)!) - run,
          to = (goal: number) => 1 + (goal - run) / more;
        if (more < 1e-6) continue;
        // The whole copies that are the nearest to what is needed, thus a small change of the speed does not double the plan.
        by = to(limit ?? Math.max(1, Math.floor(run / full! + 0.5 + 1e-6)) * full!);
        if (by < 0.5 - 1e-6) by = to(Math.ceil(run / full! - 1e-6) * full!);
      }
      if (by > (best?.by ?? 0) + 1e-9) best = { by, id, ends };
    }
    if (!best) break;
    for (const e of best.ends) {
      open.delete(e);
      grown[e] = best.id;
      if (Math.abs(best.by - 1) > 1e-6) sizes.set(e, best.by);
    }
    if (Math.abs(best.by - 1) > 1e-6) now = sized();
  }
  return { ...(last.length || floors ? sized([], last, floors) : now), grown };
}
function solveOnce(stops: Stop[], links: Link[], caps: Cap[], mixes: Mix[], last: string[][] = [], floors = false): Solution {
  const goals = stops.filter((s) => s.goal && s.goal.rate > 0 && (s.piece.net[s.goal.item] ?? 0) > 0),
    at = new Map(stops.map((s, i) => [s.id, i])),
    good = links.filter((l) => {
      const [a, b] = [stops[at.get(l.from) ?? -1], stops[at.get(l.to) ?? -1]];
      return a && b && a.piece.net[l.item] > 0 && b.piece.net[l.item] < 0;
    }),
    S = stops.length,
    L = good.length,
    // The two after the goals are the part that all goals reach, and how many times the rate all goals with most make.
    all = S + L + goals.length,
    /** What is done at least, by the place of its part in a row. The unit is all of it. */
    lows = floors ? [...stops, ...caps].filter((q) => q.least) : [],
    lowAt = (q: Stop | Cap) => {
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
  stops.forEach((s, i) => {
    if (s.limit !== undefined) row(s.limit, [i, 1]);
    const low = lowAt(s);
    if (low !== undefined) row(0, [i, -1], [low, s.least!]);
    for (const [item, rate] of Object.entries(s.piece.net)) {
      const joined = good.flatMap((l, k): [number, number][] => ((rate > 0 ? l.from : l.to) === s.id && l.item === item ? [[S + k, 1]] : []));
      if (rate > 0) {
        const g = goals.findIndex((q) => q === s && q.goal!.item === item);
        // The unit of a goal is the whole goal.
        if (joined.length || g >= 0) row(0, [i, -rate], ...joined, ...(g >= 0 ? [[S + L + g, s.goal!.rate] as [number, number]] : []));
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
        ...rest.flatMap(({ stop, item }): [number, number][] => {
          const net = stops[at.get(stop) ?? -1]?.piece.net[item] ?? 0;
          if (!net) return [];
          return [[at.get(stop)!, Math.abs(net)], ...good.flatMap((l, k): [number, number][] => ((net > 0 ? l.from : l.to) === stop && l.item === item ? [[S + k, -1]] : []))];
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
  const one = (...at: number[]) => Array.from({ length: n }, (_, i) => +at.includes(i)),
    free = goals.map((s, g) => {
      if (!s.goal!.most) return false;
      try {
        maximize([one(S + L + g)], rows, limits);
        return true;
      } catch {
        return false;
      }
    });
  goals.forEach((_, g) => {
    if (!free[g]) row(1, [S + L + g, 1]);
    row(0, [all + +free[g], 1], [S + L + g, -1]);
  });
  // Goals that need the same limited item share it: first all of them reach the same part, and then each one what it can.
  const shared = one(),
    first = one(...goals.flatMap((_, g) => (free[g] ? [] : [S + L + g]))),
    fewest = Array<number>(n).fill(0),
    // A person who sets a limit wants that stop in use, thus it comes before others that bring the same to the same place.
    others = Array<number>(n).fill(0),
    unused = Array<number>(n).fill(0),
    // The connections come before the outside.
    most = Array<number>(n).fill(0);
  good.forEach((l, k) => stops[at.get(l.to)!].open?.includes(l.item) && (most[S + k] = 1));
  good.forEach((l, k) => l.first && (most[S + k] = 1));
  const limited = (l: Link) => !!stops[at.get(l.from)!].limit || caps.some((c) => c.links.includes(l.id));
  good.forEach((l, k) => !l.first && !limited(l) && good.some((q) => q.to === l.to && q.item === l.item && limited(q)) && (others[S + k] = -1));
  stops.forEach((s, i) => {
    fewest[i] = -1;
    if (!goals.length && s.limit) first[i] = 1 / s.limit;
  });
  for (const [i, { id, piece, stuck = [] }] of stops.entries())
    for (const item of stuck) {
      unused[i] -= Math.max(0, piece.net[item] ?? 0);
      good.forEach((l, k) => l.from === id && l.item === item && (unused[S + k] += 1));
    }
  if (goals.length > 1 && !free.every(Boolean)) shared[all] = 1;
  // Then the goals with most, in the same way.
  const after = free.some(Boolean) ? [one(all + 1), one(...goals.flatMap((_, g) => (free[g] ? [S + L + g] : [])))] : [],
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
            most,
          ],
          rows,
          limits,
        )
      : [],
    out: Solution = { runs: {}, flows: {}, needs: {}, spare: {}, reached: {}, most: {}, grown: {} };
  good.forEach((l, k) => (out.flows[l.id] = x[S + k]));
  goals.forEach((s, g) => {
    out.reached[s.id] = free[g] ? 1 : x[S + L + g];
    if (free[g]) out.most[s.id] = x[S + L + g] * s.goal!.rate;
  });
  stops.forEach((s, i) => {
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
  const sinks = links.filter((l) => stops[at.get(l.to) ?? -1]?.piece.ports?.some((p) => p.sink && (p.stores ? !isFluid(l.item) : sinkPoints(l.item))));
  for (const s of stops)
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

/** A goal that the plan does not reach, because some stops need more copies than their limits permit. */
export interface Shortfall {
  /** The stop with the goal. */
  id: string;
  /** The stops and the caps that hold it back, with how much of each the whole goal needs. It can be the stop itself. For a cap, run is what goes through it in a minute. */
  by: { id: string; run: number }[];
}
/**
 * Which limits hold the goals back, and what they would have to be. solution is what solve gives for the same plan. A goal that fails without a limit is not in the list.
 * @deprecated Use `shortfalls` of a `Network`, or of its solution.
 */
export function shortfalls(stops: Stop[], links: Link[], { reached }: Pick<Solution, "reached">, caps: Cap[] = [], mixes: Mix[] = []): Shortfall[] {
  const short = stops.filter((s) => reached[s.id] < 0.999);
  if (!short.length || !(caps.length || stops.some((s) => s.limit !== undefined))) return [];
  const all = solve(
      stops.map((s) => ({ ...s, limit: undefined, least: undefined, goal: s.goal?.most ? undefined : s.goal })),
      links,
      [],
      mixes,
    ),
    passes = (run: number, limit: number) => run > limit * (1 + 1e-6) + 1e-9,
    tight = [
      ...stops.filter((s) => s.limit !== undefined && passes(all.runs[s.id], s.limit)).map((s) => ({ id: s.id, run: all.runs[s.id], at: [s.id] })),
      ...caps
        .map((c) => ({
          id: c.id,
          rate: c.rate,
          run: throughCap(c, all),
          at: [...links.filter((l) => c.links.includes(l.id)).map((l) => l.to), ...(c.rest ?? []).map((q) => q.stop)],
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
