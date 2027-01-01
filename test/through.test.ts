import { describe, expect, it } from "vitest";
import { connectorsOf } from "../src/factory/connectors.js";
import type { FactoryData, BuildingData, End } from "../src/factory/index.js";
import type { Vec3 } from "../src/model/index.js";
import { Stack } from "../src/factory/index.js";
import { flowsOf, lanesOf } from "../src/production/lanes.js";
import { pieceOf } from "../src/production/openings.js";
import { pipeRuns } from "../src/production/ways.js";
import { standing } from "./keys.js";
import { throughOf } from "../src/production/through.js";

/** The names of the arms of a junction, from their directions in the data of the game. */
const NAMES = Object.fromEntries(connectorsOf("PipelineJunction_Cross").map((c) => [Math.abs(c.way[0]) > 0.5 ? (c.way[0] > 0 ? "+x" : "-x") : c.way[2] > 0 ? "+z" : "-z", c.name])),
  arm = (b: string, way: string): [string, string] => [b, NAMES[way]],
  joint = (to: Record<string, [string, string]>): End[] =>
    Object.values(NAMES).map((name) => ({ name, pipe: true, to: Object.entries(to).find(([way]) => NAMES[way] === name)?.[1] }));

const building = (id: string, type: string, position: Vec3, more: Partial<BuildingData> = {}): BuildingData => ({
    id,
    type,
    position,
    rotation: [0, 0, 0, 1],
    scale: [1, 1, 1],
    ...more,
  }),
  pipe = (id: string, from: Vec3, way: Vec3, [a, b]: [End["to"]?, End["to"]?]) =>
    building(id, "Pipeline", from, {
      path: [[0, 0, 0], way],
      ends: [a, b].map((to, i) => ({ name: "PipelineConnection" + i, pipe: true, to })),
    });

/** A refinery at the back of 24 m x 24 m, with its water pipe along z: from the junction j1, where the pipe comes in at the side, to j2. */
const refinery = (...more: BuildingData[]): FactoryData => ({
  name: "Test",
  description: "",
  designer: [3, 3, 3],
  cost: [],
  gameBuild: 0,
  buildings: [
    ...[-8, 0, 8].flatMap((x) => [-8, 0, 8].map((z) => building(`f${x} ${z}`, "Foundation_8x1_01", [x, 0.5, z]))),
    building("r", "OilRefinery", [6, 1, 0], { recipe: "Recipe_Alternate_PureIronIngot", ends: [{ name: "PipeInputFactory", pipe: true, to: ["p3", "PipelineConnection1"] }] }),
    building("j1", "PipelineJunction_Cross", [-10, 2.75, -8], { ends: joint({ "-x": ["p1", "PipelineConnection1"], "+z": ["p2", "PipelineConnection0"] }) }),
    building("j2", "PipelineJunction_Cross", [-10, 2.75, 4], { ends: joint({ "-z": ["p2", "PipelineConnection1"], "+x": ["p3", "PipelineConnection0"] }) }),
    ...more,
  ],
});
const pipes = [
  pipe("p1", [-12, 2.75, -8], [1, 0, 0], [undefined, arm("j1", "-x")]),
  pipe("p2", [-10, 2.75, -7], [0, 0, 10], [arm("j1", "+z"), arm("j2", "-z")]),
  pipe("p3", [-9, 2.75, 4], [4, 0, 0], [arm("j2", "+x"), ["r", "PipeInputFactory"]]),
];
const waysOf = (b: FactoryData) => throughOf(b).get(pieceOf(b).ports.find((p) => p.pipe)!.id);

describe("throughOf", () => {
  it("finds the way to the next row and up", () => {
    const ways = waysOf(refinery(...pipes))!;
    expect(ways.row).toEqual({ from: [-10, 2.75, 4], to: [-10, 2.75, -8] });
    expect(ways.floor).toEqual({ at: [-10, 2.75, -6], thickness: 1 });
  });
  it("does not go through a power pole", () => {
    expect(waysOf(refinery(...pipes, building("pole", "PowerPoleMk1", [-10, 1, 9])))!.row).toBeUndefined();
    expect(waysOf(refinery(...pipes, building("pole", "PowerPoleMk1", [-8, 1, 9])))!.row).toBeDefined();
  });
  it("goes up beside what is above the pipe", () => {
    expect(waysOf(refinery(...pipes, building("s", "ConveyorAttachmentSplitter", [-10, 9, -6])))!.floor!.at).toEqual([-10, 2.75, -3]);
  });
});

describe("pipeRuns", () => {
  const b = refinery(...pipes),
    piece = pieceOf(b),
    lane = lanesOf(b).find((l) => l.port.pipe)!,
    port = lane.port,
    /** The start and the end of each part along one axis, or nothing for a part without flow. */
    along = (stack: Stack, copy: number, id: string, axis: number) =>
      pipeRuns(b, lane, flowsOf(b), stack.taps(port, copy))!
        .get(id)!
        .map((r) => r.moving && r.path.map((p) => p[axis])),
    stack = new Stack({ ...standing(piece), ports: [port] }, { copies: 4, rows: 2, floors: 2, through: new Map([[port.id, waysOf(b)!]]) });
  it("goes from the opening to the machine and to the next row", () => {
    expect(along(stack, 0, "p1", 0)).toEqual([[-12, -11]]);
    expect(along(stack, 0, "p2", 2)).toEqual([[-6, 3], [-7, -6]]); // prettier-ignore
  });
  it("has no flow at the opening of a copy that gets all from another row", () => {
    expect(along(stack, 1, "p1", 0)).toEqual([false]);
    expect(along(stack, 1, "p2", 2)).toEqual([[-7, 3]]);
  });
  it("starts at the floor hole on an upper floor", () => {
    expect(along(stack, 2, "p2", 2)).toEqual([false, [-6, 3]]);
    expect(along(stack, 2, "p3", 0)).toEqual([[-9, -5]]);
  });
  it("sends nothing from a hole back to the opening", () => {
    const runs = pipeRuns(b, lane, flowsOf(b), [{ at: [-7, 2.75, 4], copies: -1 }])!;
    expect(runs.get("p2")!.map((r) => r.moving)).toEqual([false]);
    expect(runs.get("p3")!.filter((r) => r.moving).map((r) => r.path.map((p) => p[0]))).toEqual([[-7, -5]]); // prettier-ignore
  });
});
