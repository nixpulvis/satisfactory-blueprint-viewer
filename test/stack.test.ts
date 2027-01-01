import { describe, expect, it } from "vitest";
import { beltParts, type Vec3 } from "../src/model/index.js";
import { junctionsOf } from "../src/model/pipes.js";
import { Stack, type Opening, type StackOptions, type Stackable } from "../src/factory/stack.js";
import { clashes } from "../src/factory/clashes.js";
import type { Through } from "../src/production/through.js";

const opening = (id: string, out: boolean, at: Vec3, pipe = false): Opening => ({ id, out, pipe, at });
/** 8 m wide, 32 m long and 14.5 m high: two inputs one above the other, a pipe, and an output at the other end. */
const piece: Stackable<Opening> = {
  space: { min: [0, 0, 0], max: [8, 14.5, 32] },
  ports: [opening("a", false, [0, 2.1, 2]), opening("b", false, [0, 7.1, 2]), opening("water", false, [0, 2, 30], true), opening("o", true, [8, 13.1, 30])],
};
const [a, , water, o] = piece.ports;
const pairs = (path: Vec3[]) => path.slice(1).map((q, i): [Vec3, Vec3] => [path[i], q]);
const stack = (options: StackOptions) => new Stack(piece, options);

describe("Stack", () => {
  it("fills rows, then floors, and finds the columns", () => {
    const s = stack({ copies: 7, rows: 2, floors: 2 });
    expect([s.columns, s.rows, s.floors, s.lines]).toEqual([2, 2, 2, 4]);
    expect(Array.from({ length: 7 }, (_, i) => s.spot(i))).toEqual([[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1]]); // prettier-ignore
    expect(s.solid).toEqual({ min: [-4, 0, -16], max: [12, 30.5, 48] });
  });
  it("has no more rows and floors than copies", () => {
    const s = stack({ copies: 2, rows: 5, floors: 5 });
    expect([s.columns, s.rows, s.floors]).toEqual([1, 2, 1]);
  });
  it("needs no lines for one row", () => {
    const s = stack({ copies: 3 });
    expect(s.feeds).toEqual([]);
    expect(s.space).toEqual(s.solid);
    expect(s.gate(o).at).toEqual([20, 13.1, 14]);
  });
  it("knows the space of the buildings alone, after a turn too", () => {
    const small = { ...piece, built: { min: [0, 0, 6] as Vec3, max: [8, 14.5, 32] as Vec3 } };
    expect(new Stack(small, { copies: 2 }).built).toEqual({ min: [-4, 0, -10], max: [12, 14.5, 16] });
    expect(new Stack(small, { copies: 1, turns: 2 }).built).toEqual({ min: [-4, 0, -16], max: [4, 14.5, 10] });
    const rows = new Stack(small, { copies: 2, rows: 2 });
    expect(rows.built).toEqual(rows.space);
  });
  it("has one row only if an opening is at the side of the next one", () => {
    const side = { ...piece, ports: [opening("a", false, [4, 2, 0])] };
    expect([Stack.canHaveRows(piece), Stack.canHaveRows(side)]).toEqual([true, false]);
    expect(new Stack(side, { copies: 4, rows: 2, floors: 2 })).toMatchObject({ rows: 1, floors: 2, columns: 2 });
  });
  it("has no lift in front of an opening on a higher floor", () => {
    const ports = [opening("low", false, [0, 2, 2]), opening("high", false, [0, 6, 2])];
    for (const max of [
      [8, 14.5, 32],
      [8, 10, 13],
    ] as Vec3[])
      for (const most of [{ low: 13 }, { high: 13 }]) {
        const { feeds } = new Stack({ space: { min: [0, 0, 0], max }, ports }, { copies: 15, floors: 3, most });
        expect(feeds).toHaveLength(3);
        expect(clashes({ belts: feeds.flatMap((f) => f.parts.map((p) => p.path)), splitters: feeds.flatMap((f) => f.joints) })).toEqual([]);
      }
  });
  it("keeps the line of a pipe close to its opening, also with a belt above it", () => {
    const ports = [
        opening("water", false, [0, 2.8, 2], true),
        opening("acid", false, [0, 2.8, 30], true),
        opening("ore", false, [0, 7.1, 2]),
        opening("coke", false, [0, 7.1, 30]),
      ],
      s = new Stack({ space: { min: [0, 0, 0], max: [32, 14, 32] }, ports }, { copies: 12, rows: 3, floors: 2, most: { acid: 6 } }),
      // Another pipe in the blueprint, 4 m beside the one for the acid.
      lane = Array.from({ length: 12 }, (_, i) => ([[0, 2.8, 26], [32, 2.8, 26]] as Vec3[]).map((p) => s.toWorld(p, s.spot(i)))), // prettier-ignore
      lines = (pipe: boolean) => s.feeds.filter((f) => f.port.pipe === pipe),
      paths = (pipe: boolean) => lines(pipe).flatMap((f) => f.parts.map((p) => p.path));
    expect(s.feeds.length).toBeGreaterThan(4);
    expect(clashes({ belts: paths(false), pipes: [...paths(true), ...lane], splitters: lines(false).flatMap((f) => f.joints) })).toEqual([]);
  });
  it.each([0, 1, 2, 3])("takes everything to all rows, outside of the blueprints, after %i quarter turns", (turns) => {
    for (const [copies, rows, floors] of [
      [9, 3, 1],
      [9, 1, 3],
      [7, 2, 2],
      [12, 2, 3],
    ]) {
      const s = stack({ copies, rows, floors, turns, at: [100, 0, 50] }),
        { min, max } = s.solid,
        edge = (q: Vec3) => [0, 2].some((k) => Math.abs(q[k] - min[k]) < 0.01 || Math.abs(q[k] - max[k]) < 0.01);
      expect(s.feeds.map((f) => f.port.id)).toEqual(["a", "b", "water", "o"]);
      for (const { port, parts } of s.feeds) {
        // Only a row that is not full ends before the edge.
        if (copies !== 7) expect(parts.filter((p) => edge(port.out ? p.path[0] : p.path.at(-1)!)).reduce((sum, p) => sum + p.share, 0)).toBeCloseTo(1);
        for (const [p, q] of parts.flatMap((l) => pairs(l.path))) {
          expect(p.filter((v, k) => Math.abs(v - q[k]) > 0.01).length).toBeLessThan(2);
          expect([0, 2].every((k) => (p[k] + q[k]) / 2 > min[k] + 0.1 && (p[k] + q[k]) / 2 < max[k] - 0.1) && copies !== 7).toBe(false);
        }
        // The first part starts, and that of an output ends, where a belt from outside joins it.
        expect(port.out ? parts[0].path.at(-1) : parts[0].path[0]).toEqual(s.gate(port).at);
      }
    }
  });
  it.each([
    [2, 1],
    [1, 2],
    [1, 4],
    [2, 2],
    [3, 3],
    [2, 4],
  ])("has a place of its own for each lift and splitter, with %i rows and %i floors", (rows, floors) => {
    for (const turns of [0, 1, 2, 3])
      for (const copies of [rows * floors, 2 * rows * floors - 1]) {
        const { feeds } = stack({ copies, rows, floors, turns }),
          of = (pipe: boolean) => feeds.filter((f) => f.port.pipe === pipe),
          paths = (pipe: boolean) => of(pipe).flatMap((f) => f.parts.map((p) => p.path));
        expect(clashes({ belts: paths(false), pipes: paths(true), splitters: of(false).flatMap((f) => f.joints) })).toEqual([]);
      }
  });
  it("sends the lower one of two openings to the side, below the other one", () => {
    const { feeds } = stack({ copies: 2, rows: 2 }),
      last = (id: string) => pairs(feeds.find((f) => f.port.id === id)!.parts[1].path).at(-2)!;
    expect(last("a")[0][2]).not.toBe(last("a")[1][2]);
    expect(last("b")[0][1]).not.toBe(last("b")[1][1]);
  });
  it.each([
    [3, 1],
    [1, 2],
    [2, 2],
    [1, 3],
    [2, 3],
    [3, 4],
    [1, 5],
  ])("takes two lines that are one above the other straight in, with %i rows and %i floors", (rows, floors) => {
    const ports = [opening("low", false, [0, 1, 2]), opening("high", false, [0, 6, 2])];
    for (const turns of [0, 1, 2, 3])
      for (const copies of [rows * floors, 2 * rows * floors - 1]) {
        const { feeds } = new Stack({ ...piece, ports }, { copies, rows, floors, turns });
        expect(feeds.map((f) => f.line!.aside)).toEqual([0, 0]);
        expect(clashes({ belts: feeds.flatMap((f) => f.parts.map((p) => p.path)), splitters: feeds.flatMap((f) => f.joints) })).toEqual([]);
      }
  });
  it("has only right angles, also where a line goes to the side at its own height", () => {
    const ports = [opening("low", false, [0, 2, 2], true), opening("high", false, [0, 9, 2], true)],
      { feeds } = new Stack({ ...piece, ports }, { copies: 4, rows: 2, floors: 2 });
    for (const { parts } of feeds) {
      const all = parts.flatMap(({ path }) => pairs(path));
      for (const [p, q] of all) expect(p.filter((v, k) => Math.abs(v - q[k]) > 0.01)).toHaveLength(1);
      // No two parts of a feed are in each other.
      const shared = ([p, q]: [Vec3, Vec3], [r, s]: [Vec3, Vec3]) =>
        [0, 1, 2].map((k) => Math.min(Math.max(p[k], q[k]), Math.max(r[k], s[k])) - Math.max(Math.min(p[k], q[k]), Math.min(r[k], s[k])));
      all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(shared(a, b).every((v) => v > -0.01) && shared(a, b).some((v) => v > 0.01)).toBe(false)));
    }
  });
  it("says how to build the lines in front", () => {
    const s = stack({ copies: 6, rows: 2, floors: 3 }),
      say = (id: string) => s.feeds.find((f) => f.port.id === id)!.wiring;
    expect(say("water")).toBe("5 junctions, level with the openings, and 2 pipes of 16 m from floor to floor");
    expect(say("o")).toBe("5 mergers, level with the openings, and 2 lifts of 16 m from floor to floor");
    expect(say("b")).toMatch(/^5 splitters, \d+ m above the openings, with a lift of \d+ m down to each row/);
    expect(s.wiringSteps).toHaveLength(5);
    expect(stack({ copies: 3 }).wiringSteps).toEqual([]);
    // The numbers are those of the lines.
    for (const { port, parts, line } of s.feeds) {
      const lifts = parts.flatMap(({ path }) => pairs(path).map(([p, q]) => Math.abs(p[1] - q[1]))).filter((h) => h > 0.01);
      expect(lifts.filter((h) => h === s.floorHeight)).toHaveLength(line!.up);
      if (!port.pipe) for (const h of lifts) expect(h).toBeGreaterThan(3.99);
      expect(lifts.filter((h) => Math.abs(h - line!.raise) < 0.01)).toHaveLength(line!.raise ? line!.rows : 0);
    }
  });
  it("puts the pipe below the belts", () => {
    const heights = Object.fromEntries(stack({ copies: 4, rows: 2 }).factory.ports.map((p) => [p.id, stack({ copies: 4, rows: 2 }).gate(p).at[1]]));
    expect(heights.water).toBeLessThan(heights.a);
    expect(heights.a).toBeLessThan(heights.b);
  });
  it("gives each row its own belts, without lines, if no opening on that side can share", () => {
    const s = stack({ copies: 4, rows: 2, most: { a: 2, b: 3, water: 2 } });
    expect(s.feeds.map((f) => f.port.id)).toEqual(["o"]);
    expect(s.gates(water).map((g) => g.at)).toEqual([[-4, 2, 14], [-4, 2, 46]]); // prettier-ignore
    expect(s.gates(a)[0].out).toEqual([-1, 0]);
    expect(s.gates(o)).toEqual([s.gate(o)]);
    expect(s.space.min[0]).toBe(s.solid.min[0]);
  });
  it.each([
    // [rows, floors, how many copies a pipe can serve, the copies on each pipe]
    [3, 1, 2, [2, 1]],
    [3, 2, 2, [2, 2, 2]],
    [3, 2, 3, [3, 3]],
    [3, 2, 5, [3, 3]],
    [5, 1, 4, [3, 2]],
    [2, 4, 4, [4, 4]],
    [3, 2, 1, [1, 1, 1, 1, 1, 1]],
    [3, 2, 6, [6]],
  ])("splits a pipe for %i rows and %i floors only when it needs more, with %i copies on one", (rows, floors, most, each) => {
    const s = stack({ copies: rows * floors, rows, floors, most: { water: most } }),
      feeds = s.feeds.filter((f) => f.port === water);
    expect(s.gates(water).map((g) => g.copies)).toEqual(each);
    expect(feeds.map((f) => f.parts[0].share * rows * floors)).toEqual(each.map((n) => expect.closeTo(n)));
    expect(feeds.map((f) => f.parts[0].path[0])).toEqual(s.gates(water).map((g) => g.at));
    // Each row has its pipe once, and two pipes never touch.
    const ends = feeds.flatMap((f) => f.parts.map((p) => p.path.at(-1)!)).filter((q) => q[0] === s.solid.min[0]);
    expect(new Set(ends.map(String)).size).toBe(rows * floors);
    const corners = feeds.map((f) => new Set(f.parts.flatMap((p) => p.path.map(String))));
    corners.forEach((c, i) => corners.slice(i + 1).forEach((o) => expect([...c].filter((q) => o.has(q))).toEqual([])));
  });
  it("uses the height of a floor that the page gives", () => {
    expect(stack({ copies: 2, floors: 2 }).toWorld([0, 0, 0], [0, 0, 1])[1]).toBe(16);
    expect(stack({ copies: 2, floors: 2, floorHeight: 32 }).toWorld([0, 0, 0], [0, 0, 1])[1]).toBe(32);
  });
  it("has a junction where the pipes to the rows part", () => {
    const { parts, joints } = stack({ copies: 6, rows: 3 }).feeds.find((f) => f.port.pipe)!;
    const found = junctionsOf(parts.map((p) => p.path)).map(String);
    for (const at of joints) expect(found).toContain(String(at));
  });
});

describe("beltParts", () => {
  it("finds the lifts between the level parts", () => {
    const { level, lifts } = beltParts([[0, 1, 0], [4, 1, 0], [8, 1, 0], [8, 9, 0], [8, 9, 6]]); // prettier-ignore
    expect(level).toEqual([[[0, 1, 0], [8, 1, 0]], [[8, 9, 0], [8, 9, 6]]]); // prettier-ignore
    expect(lifts).toEqual([
      {
        x: 8,
        z: 0,
        from: 1,
        to: 9,
        along: "x",
        ways: [
          [-1, 0],
          [0, 1],
        ],
      },
    ]);
  });
  describe("with a pipe that goes through the blueprint", () => {
    const row = { from: [2, 2, 24] as Vec3, to: [2, 2, 4] as Vec3 },
      floor = { at: [4, 2, 10] as Vec3, thickness: 1 },
      through = (z = 4) => ({ ...piece, ports: [{ ...water, at: [0, 2, z] as Vec3 }] }),
      feedOf = (ways: Through, options: StackOptions, z?: number) => {
        const s = new Stack(through(z), { ...options, through: new Map([["water", ways]]) });
        return { s, feeds: s.feeds };
      };
    it("joins the rows and the floors inside, and needs no room outside", () => {
      const { s, feeds } = feedOf({ row, floor }, { copies: 4, rows: 2, floors: 2, at: [4, 0, 16] });
      expect(s.space).toEqual(s.solid);
      expect(feeds).toHaveLength(1);
      expect(feeds[0].parts).toEqual([
        { path: [[2, 2, 24], [2, 2, 36]], share: 0.25 },
        { path: [[4, 2, 10], [4, 18, 10]], share: 0.5 },
        { path: [[2, 18, 24], [2, 18, 36]], share: 0.25 },
      ]); // prettier-ignore
      expect(feeds[0].holes).toEqual([{ at: [4, 16.5, 10], thickness: 1 }]);
      expect(s.gate(s.factory.ports[0]).at).toEqual([0, 2, 4]);
    });
    it("starts at the row with the opening that is the nearest to the outside", () => {
      const { s, feeds } = feedOf({ row }, { copies: 3, rows: 3, at: [4, 0, 16] }, 30);
      expect(s.gate(s.factory.ports[0]).at).toEqual([0, 2, 94]);
      expect(feeds[0].parts.map((p) => p.share)).toEqual([expect.closeTo(2 / 3), expect.closeTo(1 / 3)]);
      expect(feeds[0].parts[0].path).toEqual([[2, 2, 68], [2, 2, 56]]); // prettier-ignore
    });
    it("has only straight lines if the last pipe serves a single row", () => {
      const ports = [water, { ...water, id: "oil", at: [0, 2, 26] as Vec3 }],
        s = new Stack({ ...piece, ports }, { copies: 3, rows: 3, floors: 1, most: { water: 2, oil: 2 } });
      expect(s.gates(ports[1]).map((g) => g.copies)).toEqual([2, 1]);
      for (const [p, q] of s.feeds.flatMap((f) => f.parts).flatMap((l) => pairs(l.path))) expect(p.filter((v, k) => Math.abs(v - q[k]) > 0.01)).toHaveLength(1);
    });
    it("still goes outside for the direction that has no way", () => {
      const { s, feeds } = feedOf({ floor }, { copies: 4, rows: 2, floors: 2, at: [4, 0, 16] });
      expect(s.space.min[0]).toBeLessThan(0);
      const outside = feeds[0].parts.filter((p) => p.path.every((q) => q[0] < 0));
      expect(outside.every((p) => p.path.every((q) => q[1] === 2))).toBe(true);
      expect(feeds[0].holes).toHaveLength(2);
      // The items of the upper floor come in through the row below it.
      expect(feeds[0].parts.filter((p) => p.path.at(-1)![0] === 0).map((p) => p.share)).toEqual([0.5, 0.5]);
    });
  });
});

describe("the lanes of a row", () => {
  const lanes = [
      { port: a, at: [0, 2.1, 2] as Vec3, next: [6, 2.1, 2] as Vec3 },
      { port: o, at: [8, 13.1, 30] as Vec3, next: [2, 13.1, 30] as Vec3 },
    ],
    /** The places along x, for a row where the middle of the first copy is at 0. */
    along = (options: StackOptions) => stack(options).joins(lanes).map((j) => [j.port.id, j.copy, j.path[0][0], j.path[1][0], j.copies]); // prettier-ignore

  it("go from each copy to the next one, in the direction of the items", () => {
    expect(along({ copies: 3 })).toEqual([
      ["a", 0, 2, 4, 2],
      ["a", 1, 10, 12, 1],
      ["o", 0, 4, 6, 1],
      ["o", 1, 12, 14, 2],
    ]);
  });
  it("stay in their row, and count only what is in it", () => {
    const s = stack({ copies: 5, rows: 2 });
    expect(s.joins(lanes).map((j) => [j.port.id, j.copy, j.copies])).toEqual([["a", 0, 2], ["a", 1, 1], ["a", 3, 1], ["o", 0, 1], ["o", 1, 2], ["o", 3, 1]]); // prettier-ignore
    expect([0, 1, 2, 3, 4].map((copy) => [s.carries(a, copy), s.carries(o, copy)])).toEqual([[3, 1], [2, 2], [1, 3], [2, 1], [1, 2]]); // prettier-ignore
  });
  it("start where the row takes its items, also at the other side", () => {
    const right = opening("r", false, [8, 2.1, 2]),
      s = new Stack({ ...piece, ports: [right] }, { copies: 3 }),
      found = s.joins([{ port: right, at: [8, 2.1, 2], next: [2, 2.1, 2] }]);
    expect(found.map((j) => [j.path[0][0], j.path[1][0], j.copies])).toEqual([[6, 4, 1], [14, 12, 2]]); // prettier-ignore
  });
  it("have no belt if they turn, end in the blueprint, or touch the next copy", () => {
    const next = (at?: Vec3) => stack({ copies: 3 }).joins([{ port: a, at: [0, 2.1, 2], next: at }]);
    expect([next(), next([6, 2.1, 8]), next([6, 7.1, 2]), next([8, 2.1, 2])]).toEqual([[], [], [], []]);
  });
});
