import { describe, expect, it } from "vitest";
import { Belt, Building, Factory, Hypertube, Lift, Machine, Pipe, PowerLine, Railway, SmartSplitter, Splitter } from "../src/factory/index.js";
import { Model } from "../src/model/index.js";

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
