import { describe, expect, it } from "vitest";
import { Belt, Building, Factory, Lift, Machine, Pipe, Splitter } from "../src/factory/index.js";
import type { Vec3 } from "../src/model/index.js";
import { Recipe } from "../src/plan/index.js";

const smelter = new Machine("SmelterMk1", { id: "smelter" }),
  constructor = (at: Vec3, turns = 0) => new Machine("ConstructorMk1", { id: "constructor", at, turns }),
  /** The points of the line where it changes its direction or gets round. */
  corners = (b: Belt | Pipe) => b.spline!.map(({ at }) => at.map((n, i) => Math.round((n + b.position[i]) * 100) / 100)),
  port = (b: Building, name: string) => b.ports.find((p) => p.name === name)!;

describe("a belt between two buildings", () => {
  it("goes straight if it can", () => {
    expect(corners(new Belt(smelter, constructor([0, 0, 20])))).toEqual([[0, 1, 2], [0, 1, 17]]); // prettier-ignore
  });
  it("turns at right angles, half way between the two", () => {
    expect(corners(new Belt(smelter, constructor([10, 0, 21])))).toEqual([[0, 1, 2], [0, 1, 8], [2, 1, 10], [8, 1, 10], [10, 1, 12], [10, 1, 18]]); // prettier-ignore
  });
  it("has no right angles if there is no room for them", () => {
    expect(corners(new Belt(smelter, constructor([2, 0, 20])))).toHaveLength(4);
    expect(new Belt(smelter, constructor([2, 0, 20])).size.width).toBeLessThan(4);
  });
  it("leaves and arrives in the direction of the openings, wherever they are, and stays out of both machines", () => {
    for (let turns = 0; turns < 4; turns++)
      for (const x of [-16, -8, 0, 8, 16])
        for (const z of [-20, 20]) {
          const to = constructor([x, 0, z], turns),
            belt = new Belt(smelter, to),
            [start, end] = belt.ports,
            [out, into] = [port(smelter, "Output2"), port(to, "Input0")];
          expect(start.at).toEqual(out.at.map((n) => expect.closeTo(n, 6)));
          expect(end.at).toEqual(into.at.map((n) => expect.closeTo(n, 6)));
          expect(start.way).toEqual(out.way.map((n) => expect.closeTo(-n, 6)));
          expect(end.way).toEqual(into.way.map((n) => expect.closeTo(-n, 6)));
          for (const b of [smelter, to]) {
            const { width, length } = b.size,
              [w, l] = b === to && turns % 2 ? [length, width] : [width, length],
              // The openings are a little inside of the machine.
              within = belt.path.filter(([px, , pz]) => {
                const p = [px + belt.position[0], pz + belt.position[2]];
                return (
                  Math.abs(p[0] - b.position[0]) < w / 2 && Math.abs(p[1] - b.position[2]) < l / 2 && [start.at, end.at].every((e) => Math.hypot(p[0] - e[0], p[1] - e[2]) > 3)
                );
              });
            expect(within).toEqual([]);
          }
        }
  });
  it("rises on a straight part, and not more than the game lets it", () => {
    const belt = new Belt(smelter, constructor([0, 4, 24]));
    expect(corners(belt).at(-1)).toEqual([0, 5, 21]);
    expect(() => new Belt(smelter, constructor([0, 16, 24]))).toThrow("too steep");
    expect(() => new Belt(smelter, constructor([0, 0, 80]))).toThrow("too long");
    expect(() => new Belt(port(new Splitter(), "Output1"), port(new Splitter({ at: [3, 0, 1] }), "Input1"))).toThrow("no room");
  });
  it("has its rise on the longest part, if that is not steep then", () => {
    expect(corners(new Belt(smelter, constructor([12, 6, 24])))).toHaveLength(8);
  });
  it("is joined to both, thus a factory knows what flows", () => {
    const first = new Machine("SmelterMk1", { id: "smelter", recipe: Recipe.of("Recipe_IngotIron") }),
      second = new Machine("ConstructorMk1", { id: "constructor", at: [10, 0, 20], recipe: Recipe.of("Recipe_IronRod") }),
      factory = new Factory({ buildings: [first, second, new Belt(first, second, { id: "belt", mark: 2 })] });
    expect(factory.belts.links.map(({ from, to }) => [from, to])).toEqual([["smelter", "constructor"]]);
    // The file of the game has the connection too.
    expect(Factory.readBlueprint("Rods", factory.writeBlueprint().sbp.buffer).belts.links).toHaveLength(1);
  });
  it("takes the nearest openings, or the one that a person chooses", () => {
    const assembler = new Machine("AssemblerMk1", { at: [0, 0, 30] }),
      ends = [-10, 10].map((x) => new Belt(new Machine("SmelterMk1", { at: [x, 0, 0] }), assembler).ends![1].to![1]);
    expect(new Set(ends).size).toBe(2);
    const [chosen] = assembler.inputs;
    expect(new Belt(smelter, chosen).ends![1].to).toEqual([assembler.id, chosen.name]);
    expect(() => new Belt(chosen, assembler)).toThrow("can't start");
    expect(() => new Belt(new Building("PowerPoleMk1"), assembler)).toThrow("does not know");
    expect(() => new Pipe(smelter, assembler)).toThrow("no output for a Pipeline");
  });
  it("can start or end at a place, or go through points from an opening", () => {
    const [output] = smelter.outputs,
      to = constructor([10, 0, 30]),
      belt = new Belt(output, [12, 1, 20]);
    expect(corners(belt)).toEqual([[0, 1, 2], [0, 1, 18], [2, 1, 20], [12, 1, 20]]); // prettier-ignore
    expect(belt.ends!.map((e) => e.to)).toEqual([["smelter", "Output2"], undefined]);
    expect(new Belt([10, 1, 10], to.inputs[0]).ends!.map((e) => e.to)).toEqual([undefined, ["constructor", "Input0"]]);
    expect(corners(new Belt([0, 1, 0], [0, 1, 9]))).toEqual([[0, 1, 0], [0, 1, 9]]); // prettier-ignore
    const through = new Belt([output, [0, 1, 10], [10, 1, 10], to.inputs[0]]);
    expect(corners(through)).toEqual([[0, 1, 2], [0, 1, 8], [2, 1, 10], [8, 1, 10], [10, 1, 12], [10, 1, 27]]); // prettier-ignore
    expect(through.ends!.map((e) => e.to)).toEqual([["smelter", "Output2"], ["constructor", "Input0"]]); // prettier-ignore
    expect(() => new Belt([[0, 1, 0], output, [0, 1, 20]])).toThrow("only at its two ends");
    expect(() => new Belt([to.inputs[0], [0, 1, 20]])).toThrow("can't start");
  });
  it("brings parts to a Space Elevator", () => {
    const { inputs } = new Building("SpaceElevator", { id: "elevator", at: [0, 0, 60] });
    expect(inputs).toHaveLength(6);
    expect(new Belt(new Machine("AssemblerMk1", { at: [15, 0, 12] }), inputs[1]).ends![1].to).toEqual(["elevator", "Input2"]);
  });
  it("also joins lifts, splitters and other belts", () => {
    const lift = new Lift({ id: "lift", at: [0, 1, 14], height: 8, turns: 1, endTurns: 2 }),
      splitter = new Splitter({ id: "splitter", at: [0, 9, 24], turns: 3 });
    expect(new Belt(smelter, lift).ends!.map((e) => e.to)).toEqual([["smelter", "Output2"], ["lift", "ConveyorAny0"]]); // prettier-ignore
    expect(corners(new Belt(lift, splitter))).toEqual([[0, 9, 14], [0, 9, 23]]); // prettier-ignore
    const first = new Belt([[0, 1, 0], [8, 1, 0]], { id: "first" }); // prettier-ignore
    expect(new Belt(first, new Splitter({ at: [20, 1, 0] })).ends![0].to).toEqual(["first", "ConveyorAny1"]);
  });
});

it("lets a pipe go straight up where a belt can't", () => {
  const [low, high] = [0, 12].map((y, i) => new Building("PipelineJunction_Cross", { at: [i * 14, 1 + y, 0] }));
  expect(corners(new Pipe(low, high)).some(([, y]) => y === 3)).toBe(true);
});
