import { readFileSync } from "node:fs";
import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { Beam, Belt, Building, Extractor, Factory, Hypertube, Lift, Machine, Pipe, PowerLine, Line, Railway, Sign, SmartSplitter, Splitter, Item } from "../src/factory/index.js";
import { Model } from "../src/model/index.js";
import { keys } from "./keys.js";

const near = (v: number[]) => v.map((n) => expect.closeTo(n, 6));

describe("what a player builds along a line", () => {
  it("knows its mark and its speed", () => {
    const belt = new Belt([[0, 1, 0], [8, 1, 0]], { mark: 3 }), // prettier-ignore
      pipe = new Pipe([[0, 1, 0], [8, 1, 0]], { mark: 2 }), // prettier-ignore
      lift = new Lift({ at: [8, 1, 0], height: -4, mark: 6 });
    expect([belt, pipe, lift].map(({ type, mark, speed }) => [type, mark, speed])).toEqual([
      ["ConveyorBeltMk3", 3, 270],
      ["PipelineMK2", 2, 600],
      ["ConveyorLiftMk6", 6, 1200],
    ]);
    expect(lift.top).toEqual([0, -4, 0]);
  });
  it("knows the lowest mark that carries a rate", () => {
    expect([60, 61, 1200, 1201].map((rate) => Belt.markFor(rate))).toEqual([1, 2, 6, 0]);
    expect([Lift.markFor(300), Pipe.markFor(300), Pipe.markFor(301), Pipe.markFor(601)]).toEqual([4, 1, 2, 0]);
    expect([Belt.speeds.length, Pipe.speeds]).toEqual([6, [300, 600]]);
  });
  it("can't be what the game does not have", () => {
    expect(() => new Belt([[0, 1, 0], [8, 1, 0]], { mark: 7 })).toThrow("no Conveyor Belt Mk.7"); // prettier-ignore
    expect(() => new Pipe([[0, 1, 0], [8, 1, 0]], { mark: 3 })).toThrow("no Pipeline Mk.3"); // prettier-ignore
    expect(() => new Belt([[0, 1, 0], [0, 9, 0]])).toThrow("new Lift"); // prettier-ignore
    expect(() => new Belt([[0, 1, 0]])).toThrow("two points");
    expect(() => new Building("ConveyorBeltMk1")).toThrow("new Belt");
  });
  it("joins what it meets in another part of a factory", () => {
    const part = (from: number) => new Factory({ buildings: [new Belt([[from, 1, 0], [from + 8, 1, 0]], { id: "belt" })] }), // prettier-ignore
      { flat } = new Factory({ parts: [0, 8].map((from) => ({ id: "at " + from, factory: part(from) })) });
    expect(flat.buildings[0].ends).toContainEqual({ name: "ConveyorAny1", pipe: false, to: ["at 8/belt", "ConveyorAny0"] });
  });
});

describe("a power line", () => {
  const pole = new Building("PowerPoleMk1", { id: "pole", at: [0, 0, 0] }),
    machine = new Machine("SmelterMk1", { id: "smelter", at: [20, 0, 0] });
  it("hangs between the connectors of two buildings", () => {
    const line = new PowerLine(pole, machine);
    expect(line.wire).toEqual(["pole", "smelter"]);
    expect(line.line![0]).toEqual(near(pole.tip));
    expect(line.draw(new Model()).children).toHaveLength(2);
    expect(line.curve!.getPoint(0).toArray()).toEqual(line.line![0]);
  });
  it("can have only the ids of two buildings, or only two places", () => {
    expect(new PowerLine("a", "b").wire).toEqual(["a", "b"]);
    const line = new PowerLine([0, 7, 0], [9, 7, 0]);
    expect([line.wire, line.line]).toEqual([undefined, [[0, 7, 0], [9, 7, 0]]]); // prettier-ignore
  });
});

it("gives each building of a file its class, and draws it as the new one", () => {
  // prettier-ignore
  const made = [
    new Belt([[0, 1, 0], [8, 1, 0], [8, 1, 8]]), new Lift({ height: 6, endTurns: 1 }), new Pipe([[0, 1, 0], [8, 1, 0]]), new Hypertube([[0, 1, 0], [8, 1, 0]]),
    new Railway([[0, 0, 0], [16, 0, 0]]), new PowerLine([0, 7, 0], [9, 7, 0]), new Splitter(), new SmartSplitter({ left: "overflow" }), new Machine("SmelterMk1"),
  ];
  const read = new Factory({ buildings: made.map((b) => ({ ...b })) }).buildings;
  expect(read.map((b) => b.constructor)).toEqual(made.map((b) => b.constructor));
  expect(read).toEqual(made);
});

describe("what a player builds, and its cost", () => {
  it("puts a beam from one place to another, with the length that it has", () => {
    const beam = new Beam([1, 2, 3], [4, 8, -3], { type: "Beam_Painted" }),
      [group] = beam.draw(new Model()).children;
    expect(beam.size).toEqual({ width: 1, length: expect.closeTo(9, 6), height: 1 });
    group.updateMatrixWorld(true);
    // The far end of the drawn beam is where the beam ends.
    expect(group.localToWorld(new Vector3(9, 0, 0)).toArray()).toEqual(near([4, 8, -3]));
    // Its sides stay upright.
    expect(new Vector3(0, 0, 1).applyQuaternion(group.quaternion).y).toBeCloseTo(0, 6);
    // One Steel Beam for each 4 m.
    expect(keys(beam.cost)).toEqual([["Desc_SteelPlate", 3]]);
    expect(() => new Beam([1, 2, 3], [1, 2, 3])).toThrow("two different places");
  });

  it("has the class for each line and each machine of a file, thus nothing that is only there gets lost", () => {
    const file = new Uint8Array(readFileSync(new URL("fixtures/container-and-belts.sbp", import.meta.url))),
      factory = Factory.readBlueprint("Test", file.buffer);
    expect(factory.buildings.filter((b) => "path" in b).every((b) => b instanceof Line)).toBe(true);
    expect(factory.buildings.filter((b) => b instanceof Line)).toHaveLength(4);
    expect(factory.with({ buildings: [new Machine("SmelterMk1"), new Building("Ladder")] }).machines).toHaveLength(1);
  });

  it("makes a sign of a size in the game", () => {
    const sign = new Sign({ size: "Large", at: [0, 4, 0], text: "Iron Rods" });
    expect(sign.type).toBe("StandaloneWidgetSign_Large");
    expect(sign.size).toEqual({ width: 8, length: 0.15, height: 4 });
    expect(keys(sign.cost)).toEqual([["Desc_CopperSheet", 4], ["Desc_SteelPlateReinforced", 3], ["Desc_CrystalOscillator", 1]]); // prettier-ignore
    expect(Building.from({ ...sign })).toBeInstanceOf(Sign);
    expect(() => new Building("StandaloneWidgetSign_Large")).toThrow("new Sign");
  });

  it("knows the cost of each building, with what is in its slots", () => {
    expect(keys(new Building("Railing_01").cost)).toEqual([["Desc_IronRod", 2]]);
    const plain = new Map(new Machine("ConstructorMk1").cost),
      fast = new Map(new Machine("ConstructorMk1", { clock: 2.5, somersloops: 1 }).cost);
    expect(keys([...fast].filter(([item]) => !plain.has(item)))).toEqual([["Desc_CrystalShard", 3], ["Desc_WAT1", 1]]); // prettier-ignore
    expect(new Building("ThingOfAMod").cost).toBeUndefined();
  });

  it("knows the cost of what no blueprint can have", () => {
    const miner = new Extractor("MinerMk1", { clock: 1.5 });
    expect(miner.cost!.map(([item, n]) => [item.name, n])).toEqual(expect.arrayContaining([["Portable Miner", 1], ["Iron Plate", 10], ["Concrete", 10], ["Power Shard", 1]])); // prettier-ignore
    expect(new Map(new Machine("HadronCollider", { somersloops: 4 }).cost).get(Item.of("Desc_WAT1"))).toBe(4);
    expect(new Map(new Building("SpaceElevator").cost).get(Item.of("Desc_Cement"))).toBe(500);
  });

  it("adds up the cost of a factory, the same as its file says", () => {
    const pole = new Building("PowerPoleMk1", { at: [0, 0, 0] }),
      far = new Building("PowerPoleMk1", { at: [30, 0, 0] }),
      // The plain data of a line has no ends: the cost needs the places of the two poles.
      { line: _, ...wire } = { ...new PowerLine(pole, far) },
      row = new Factory({ buildings: [pole, far, wire, new Belt([[0, 1, 8], [8, 1, 8]])] }), // prettier-ignore
      read = Factory.readBlueprint("Row", row.writeBlueprint().sbp.buffer);
    expect(new Map(row.cost).get(Item.of("Desc_Cable"))).toBe(2);
    expect(row.cost).toEqual(read.cost);
    // With one more railing, the cost in the file is not true any more.
    const more = read.with({ buildings: [...read.buildings, new Building("Railing_01")] });
    expect(new Map(more.cost).get(Item.of("Desc_IronRod"))).toBe((new Map(read.cost).get(Item.of("Desc_IronRod")) ?? 0) + 2);
    // Two copies cost two times as much.
    const two = new Factory({
      parts: [
        { id: "a", factory: row },
        { id: "b", factory: row, at: [0, 0, 40] },
      ],
    });
    expect(two.cost).toEqual(row.cost.map(([item, n]) => [item, 2 * n]));
    expect(two.flat.cost).toEqual(two.cost);
  });
});
