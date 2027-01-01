import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readBlueprint } from "../src/blueprint/read.js";
import type { Vec3 } from "../src/model/index.js";
import { clashes, linesIn, type Lines } from "../src/factory/clashes.js";

const what = (lines: Lines) => clashes(lines).map((c) => c.what);
const lift = (x: number, z: number, low = 2, high = 16): Vec3[] => [[x, low, z], [x, high, z]]; // prettier-ignore

describe("clashes", () => {
  it("finds two lifts in one place, but not side by side or one above the other", () => {
    expect(what({ belts: [lift(0, 0), lift(0, 0)] })).toEqual(["lifts"]);
    expect(what({ belts: [lift(0, 0), lift(1, 0, 10, 30)] })).toEqual(["lifts"]);
    expect(what({ belts: [lift(0, 0), lift(2, 0)] })).toEqual([]);
    expect(what({ belts: [lift(0, 0), lift(0, 0, 16, 30)] })).toEqual([]);
  });
  it("finds a splitter at a lift or in another splitter", () => {
    expect(what({ belts: [lift(2, 0)], splitters: [[0, 8, 0]] })).toEqual(["lift at a splitter"]);
    expect(what({ belts: [lift(3, 0)], splitters: [[0, 8, 0]] })).toEqual([]);
    // A lift can start right at a side of the splitter, but not go past it.
    expect(what({ belts: [lift(1, 0, 2, 8)], splitters: [[0, 8, 0]] })).toEqual([]);
    expect(what({ belts: [lift(1, 0, 2, 16)], splitters: [[0, 8, 0]] })).toEqual(["lift at a splitter"]);
    expect(what({ belts: [lift(1, 1, 2, 8)], splitters: [[0, 8, 0]] })).toEqual(["lift at a splitter"]);
    expect(what({ splitters: [[0, 2, 0], [3, 2, 0], [0, 6, 0]] })).toEqual(["splitters"]); // prettier-ignore
  });
  it("finds belts that cross or lie in each other, but not those that meet in a splitter", () => {
    const along: Vec3[] = [[-10, 2, 0], [10, 2, 0]], // prettier-ignore
      branch: Vec3[] = [[0, 2, 0], [0, 2, 10]]; // prettier-ignore
    expect(what({ belts: [along, [[0, 2, -10], [0, 2, 10]]] })).toEqual(["belts"]); // prettier-ignore
    expect(what({ belts: [along, [[0, 4, -10], [0, 4, 10]]] })).toEqual([]); // prettier-ignore
    expect(what({ belts: [along, [[-10, 2, 1], [10, 2, 1]]] })).toEqual(["belts"]); // prettier-ignore
    expect(what({ belts: [along, branch] })).toEqual(["belts"]);
    expect(what({ belts: [along, branch], splitters: [[0, 2, 0]] })).toEqual([]);
    expect(what({ belts: [along, [[10, 2, 0], [10, 2, 10]]] })).toEqual([]); // prettier-ignore
    expect(what({ belts: [[[-10, 8, 0], [10, 8, 0]], lift(0, 0)] })).toEqual(["belt through a lift"]); // prettier-ignore
  });
  it("lets a lift touch the open end of a belt", () => {
    expect(what({ belts: [lift(-1, 0), [[0, 8, 0], [10, 8, 0]]] })).toEqual([]); // prettier-ignore
    expect(what({ belts: [lift(0, 0), [[0, 8, 0], [10, 8, 0]]] })).toEqual(["belt through a lift"]); // prettier-ignore
    expect(what({ belts: [lift(2, 1), [[0, 8, 0], [10, 8, 0]]] })).toEqual(["belt through a lift"]); // prettier-ignore
  });
  it("finds pipes that lie in each other or in a belt, but not those that meet at a junction", () => {
    const pipe: Vec3[] = [[-10, 3, 0], [10, 3, 0]]; // prettier-ignore
    expect(what({ pipes: [pipe, [[0, 3, 0], [0, 3, 10]]] })).toEqual([]); // prettier-ignore
    expect(what({ pipes: [pipe, [[10, 3, 0], [4, 3, 0], [4, 3, 8]]] })).toEqual(["pipes"]); // prettier-ignore
    expect(what({ pipes: [pipe], belts: [[[0, 2, -5], [0, 2, 5]]] })).toEqual(["belt and pipe"]); // prettier-ignore
    // The items need room above a belt, but not below it.
    const belt: Vec3[] = [[0, 4.25, -5], [0, 4.25, 5]]; // prettier-ignore
    expect(what({ pipes: [pipe], belts: [belt] })).toEqual([]);
    expect(what({ pipes: [pipe], belts: [belt.map(([x, y, z]): Vec3 => [x, y - 2.5, z])] })).toEqual(["belt and pipe"]);
  });
  it("finds nothing in the demo of the viewer", () => {
    const { buildings } = readBlueprint("Demo", new Uint8Array(fs.readFileSync(path.join(import.meta.dirname, "../demo/public/blueprints/Reinforced Iron Plates.sbp"))).buffer),
      lines = linesIn(buildings);
    expect(lines.belts.length).toBeGreaterThan(5);
    expect(clashes(lines)).toEqual([]);
  });
});
