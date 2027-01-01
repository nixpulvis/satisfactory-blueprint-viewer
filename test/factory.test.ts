import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, test } from "vitest";
import { Beam, Belt, Building, Factory, FitError, Generator, Lift, Network, Splitter, Item, type FactoryData, type BuildingData } from "../src/factory/index.js";
import { chainPower } from "../src/factory/chain.js";
import { upperFloor } from "../src/factory/copy.js";
import { idleBelts } from "../src/factory/idle.js";
import { readBlueprint } from "../src/blueprint/read.js";
import { clashes, linesIn } from "../src/factory/clashes.js";
import { flowsOf, lanesOf } from "../src/production/lanes.js";
import { mostSpeed, numbersOf } from "../src/production/numbers.js";
import { pieceOf } from "../src/production/openings.js";
import { platesOf } from "../src/production/plates.js";
import { routesOf } from "../src/production/routes.js";
import { copiesOf, solve, shortfalls } from "../src/production/solve.js";
import { turnLanes } from "../src/production/turned.js";
import { keys } from "./keys.js";

const bytes = (file: string) => {
    const { buffer, byteOffset, byteLength } = fs.readFileSync(path.join(import.meta.dirname, "..", file));
    return buffer.slice(byteOffset, byteOffset + byteLength) as ArrayBuffer;
  },
  read = (file: string) => readBlueprint(path.basename(file, ".sbp"), bytes(file));
const RODS = "demo/api/blueprints/Iron Rods.sbp",
  FILES = [
    RODS,
    ...["demo/api/blueprints/Modular Frames.sbp", "demo/api/blueprints/Plastic.sbp"],
    ...["demo/public/blueprints/Iron Ingots.sbp", "demo/public/blueprints/Reinforced Iron Plates.sbp"],
    ...["test/fixtures/container-and-belts.sbp", "test/fixtures/mod-circuitry.sbp"],
  ];
const rods = new Factory(read(RODS));
/** How far one copy is from the next in a row, so that its lanes go on. */
const PITCH = (({ min, max }) => max[0] - min[0])(rods.analysis.piece);
const row = (n: number, factory = rods) => new Factory({ parts: Array.from({ length: n }, (_, i) => ({ id: `row${i}`, factory, at: [i * PITCH, 0, 0] })) });

test.each(FILES)("%s: a factory gives the same as the functions", (file) => {
  const blueprint = read(file),
    factory = new Factory(blueprint),
    { analysis, layout } = factory,
    piece = pieceOf(blueprint),
    numbers = numbersOf(blueprint);
  expect(factory.toData()).toEqual(blueprint);
  expect(factory.flat).toBe(factory);
  expect(analysis.piece).toEqual(piece);
  for (const b of factory.buildings) {
    const { flow, branches, efficiency } = analysis.of(b);
    expect([flow, branches.length, efficiency]).toEqual([numbers.flows.get(b.id), numbers.branches.get(b.id)?.length ?? 0, piece.works.get(b.id)?.efficiency ?? 0]);
  }
  expect([analysis.power, analysis.problems.map(({ text }) => text)]).toEqual([numbers.power, numbers.problems.map(({ text }) => text)]);
  expect(analysis.routes.map(({ from, to, item }) => ({ ...(from && { from: from.id }), ...(to && { to: to.id }), item }))).toEqual(routesOf(blueprint));
  expect(layout.lanes).toEqual(lanesOf(blueprint, piece.ports));
  expect(layout.lanesAt(piece.ports.slice(0, 1))).toEqual(lanesOf(blueprint, piece.ports.slice(0, 1)));
  const itemAt = ({ items }: { items: Item[] }) => items[0];
  for (const at of [() => undefined, itemAt]) expect(new Map([...layout.flowsWith(at)].map(([id, f]) => [id, f.perMinute]))).toEqual(flowsOf(blueprint, at));
  const turning = layout.lanes.filter(({ port }) => port.turns);
  expect(factory.withTurnedLanes(turning).toData().buildings).toEqual(turning.length ? turnLanes(blueprint, turning).buildings : blueprint.buildings);
  expect(layout.plates).toEqual(platesOf(blueprint, numbers));
  expect(layout.clashes).toEqual(clashes(linesIn(blueprint.buildings)));
  expect(analysis.mostSpeed()).toBe(mostSpeed(blueprint));
  // Iron Ingots of the demo is not from the game, and stands beside the middle.
  if (!file.includes("Iron Ingots")) expect(factory.outside(blueprint.designer)).toEqual([]);
  // Each part of the analysis is worked out one time.
  expect(analysis.routes).toBe(factory.analysis.routes);
});

/** How much of an item a factory makes in a minute. */
const rateOf = ({ net }: Factory["analysis"], key: string) => net.get(Item.of(key))!;

test("a part has the same numbers wherever it stands", () => {
  const net = rods.analysis.net;
  for (const turns of [0, 1, 2, 3]) {
    const factory = new Factory({ parts: [{ id: "a", factory: rods, at: [400, 16, -80], turns }] }),
      { analysis, layout } = factory;
    expect(analysis.net).toEqual(net);
    expect(analysis.power).toEqual(rods.analysis.power);
    expect(layout.clashes).toEqual([]);
    expect(factory.flat.power.links.length).toBe(rods.power.links.length);
    // The size of the part, turned with it.
    const size = ({ min, max }: { min: number[]; max: number[] }) => min.map((v, i) => +(max[i] - v).toFixed(3)),
      [x, y, z] = size(rods.analysis.piece.tight);
    expect(size(analysis.piece.tight)).toEqual(turns % 2 ? [z, y, x] : [x, y, z]);
  }
});

test("a part in a part has the same numbers, and all ids are its own", () => {
  const inner = row(2),
    outer = new Factory({
      parts: [
        { id: "a", factory: inner },
        { id: "b", factory: inner, at: [0, 0, 100], turns: 2 },
      ],
    });
  const { buildings } = outer.toData();
  expect(new Set(buildings.map((b) => b.id)).size).toBe(4 * rods.buildings.length);
  expect(rateOf(outer.analysis, "Desc_IronRod")).toBeCloseTo(4 * rateOf(rods.analysis, "Desc_IronRod"));
  expect(outer.analysis.power.consumption).toBeCloseTo(4 * rods.analysis.power.consumption);
});

test("copies side by side join where their belts meet", () => {
  const three = row(3),
    { analysis } = three,
    count = (out: boolean, ports = three.ports) => ports.filter((p) => p.out === out).length;
  // The items of all three go through one opening at each end.
  expect([count(false), count(true)]).toEqual([count(false, rods.ports), count(true, rods.ports)]);
  expect(rateOf(analysis, "Desc_IronRod")).toBeCloseTo(3 * rateOf(rods.analysis, "Desc_IronRod"));
  expect(Math.max(...[...analysis.numbers.flows.values()].map((f) => f.perMinute))).toBeCloseTo(3 * Math.max(...[...rods.analysis.numbers.flows.values()].map((f) => f.perMinute)));
  // Apart from each other, nothing joins.
  const apart = new Factory({ parts: [0, 1].map((i) => ({ id: `${i}`, factory: rods, at: [i * PITCH * 2, 0, 0] as [number, number, number] })) });
  expect(count(false, apart.ports)).toBe(2 * count(false, rods.ports));
});

test("a factory of any size becomes a blueprint, and a file that reads the same", () => {
  const big = row(12),
    blueprint = big.toData();
  expect(blueprint.designer[0] * 8).toBeGreaterThanOrEqual(12 * PITCH);
  const again = Factory.readBlueprint("again", big.writeBlueprint().sbp.buffer);
  expect(again.buildings.length).toBe(big.flat.buildings.length);
  expect(again.analysis.net).toEqual(big.analysis.net);
  expect(again.power.groups.map((g) => g.length).sort()).toEqual(big.flat.power.groups.map((g) => g.length).sort());
});

test("only a designer limits the size", () => {
  expect(Factory.readBlueprint("x", rods.writeBlueprint({ designer: "Mk.3" }).sbp.buffer).designer).toEqual(Factory.blueprintSizes["Mk.3"]);
  const wide = row(12);
  expect(() => wide.toData()).not.toThrow();
  let error: unknown;
  try {
    wide.writeBlueprint({ designer: "Mk.1" });
  } catch (e) {
    error = e;
  }
  expect(error).toBeInstanceOf(FitError);
  expect((error as FitError).message).toMatch(/^\d+ buildings do not fit in the Blueprint Designer Mk\.1: 32 × 32 × 32 m \(width × length × height\)\.$/);
  expect((error as FitError).outside).toEqual(wide.outside("Mk.1"));
  const high = new Factory({ parts: [{ id: "up", factory: rods, at: [0, 28, 0] }] });
  expect(high.outside("Mk.1").length).toBeGreaterThan(0);
  expect(high.outside("Mk.2")).toEqual([]);
});

test("settings and marks change a building in a part", () => {
  const two = row(2),
    id = rods.buildings.find((b) => b.type === "ConstructorMk1")!.id,
    slow = two.withSettings((m) => m.id === `row1/${id}` && { clock: 0.5 });
  const alone = rods.withSettings((m) => m.id === id && { clock: 0.5 }).analysis.net;
  expect(rateOf(slow.analysis, "Desc_IronRod")).toBeCloseTo(rateOf(rods.analysis, "Desc_IronRod") + alone.get(Item.of("Desc_IronRod"))!);
  // The first one stays as it was.
  expect(rateOf(two.analysis, "Desc_IronRod")).toBeCloseTo(2 * rateOf(rods.analysis, "Desc_IronRod"));
  const belt = rods.buildings.find((b) => b.type === "ConveyorBeltMk1")!.id,
    marked = two.withMarks((line) => line.id === `row0/${belt}` && 3);
  expect(marked.flat.buildings.filter((b) => b.type === "ConveyorBeltMk3").map((b) => b.id)).toEqual([`row0/${belt}`]);
  // Only an exact mark makes a belt slower.
  const type = (factory: Factory) => factory.flat.buildings.find((b) => b.id === `row0/${belt}`)!.type,
    slower = (line: Building) => line.id === `row0/${belt}` && 2;
  expect(() => two.withMarks(() => 7)).toThrow("There is no Conveyor Belt Mk.7");
  expect([type(marked.withMarks(slower)), type(marked.withMarks(slower, { exact: true }))]).toEqual(["ConveyorBeltMk3", "ConveyorBeltMk2"]);
});

test("the network of the machines and the network of the parts are the same kind of thing", () => {
  const plates = new Factory(read("demo/public/blueprints/Reinforced Iron Plates.sbp")),
    inside = plates.belts;
  expect(inside.links.length).toBe(plates.analysis.routes.filter((r) => r.from && r.to).length);
  for (const node of inside.nodes.values()) expect(node.building?.id).toBe(node.id);
  expect(inside.inputs.length).toBeGreaterThan(0);
  expect(plates.pipes.nodes.size).toBe(0);
  // Between parts: a smelter whose belt ends where the one of a constructor starts.
  const belt = (id: string, from: number, to: number, ends: BuildingData["ends"]): BuildingData => ({
      ...{ id, type: "ConveyorBeltMk1", position: [0, 1, from], rotation: [0, 0, 0, 1], scale: [1, 1, 1], path: [[0, 0, 0], [0, 0, to - from]], ends }, // prettier-ignore
    }),
    machine = (id: string, type: string, recipe: string, z: number, ends: BuildingData["ends"]): BuildingData => ({
      ...{ id, type, recipe, position: [0, 0, z], rotation: [0, 0, 0, 1], scale: [1, 1, 1], ends },
    }),
    end = (name: string, to?: [string, string]) => ({ name, pipe: false, ...(to && { to }) }),
    ingots = new Factory({
      buildings: [
        belt("in", -20, -5, [end("ConveyorAny0"), end("ConveyorAny1", ["smelter", "Input0"])]),
        machine("smelter", "SmelterMk1", "Recipe_IngotIron", 0, [end("Input0", ["in", "ConveyorAny1"]), end("Output0", ["out", "ConveyorAny0"])]),
        belt("out", 5, 20, [end("ConveyorAny0", ["smelter", "Output0"]), end("ConveyorAny1")]),
      ],
    }),
    plate = new Factory({
      buildings: [
        belt("in", -20, -5, [end("ConveyorAny0"), end("ConveyorAny1", ["constructor", "Input0"])]),
        machine("constructor", "ConstructorMk1", "Recipe_IronPlate", 0, [end("Input0", ["in", "ConveyorAny1"]), end("Output0", ["out", "ConveyorAny0"])]),
        belt("out", 5, 20, [end("ConveyorAny0", ["constructor", "Output0"]), end("ConveyorAny1")]),
      ],
    }),
    both = new Factory().add({ id: "ingots", factory: ingots }).add({ id: "plates", factory: plate, at: [0, 0, 40] });
  expect(both.belts.links).toEqual([{ id: "ingots plates Desc_IronIngot", from: "ingots", to: "plates", item: Item.of("Desc_IronIngot") }]);
  expect(both.belts.inputs).toEqual([{ to: "ingots", item: Item.of("Desc_OreIron") }]);
  expect(both.belts.outputs).toEqual([{ from: "plates", item: Item.of("Desc_IronPlate") }]);
  expect(both.flat.belts.links.map(({ from, to }) => [from, to])).toEqual([["ingots/smelter", "plates/constructor"]]);
  // The constructor needs 30 ingots a minute, and the smelter makes 30.
  expect(keys(both.analysis.net)).toEqual({ Desc_OreIron: -30, Desc_IronPlate: 20 });
  const solution = both.belts.solve({ nodes: { plates: { output: { item: Item.of("Desc_IronPlate"), rate: 60 } } } });
  expect([solution.copies("ingots").copies, solution.copies("plates").copies]).toEqual([3, 3]);
});

test("a network solves as the functions do", () => {
  const files = ["demo/public/blueprints/Iron Ingots.sbp", RODS, "demo/public/blueprints/Reinforced Iron Plates.sbp", "demo/api/blueprints/Modular Frames.sbp"],
    [ingots, rod, plate, frame] = files.map((file) => new Factory(read(file))),
    frames = Item.of("Desc_ModularFrame"),
    link = (from: Factory, to: Factory, item: string) => ({ id: `${from.name} ${to.name}`, from: from.name, to: to.name, item }),
    links = [link(ingots, rod, "Desc_IronIngot"), link(ingots, plate, "Desc_IronIngot"), link(rod, frame, "Desc_IronRod"), link(plate, frame, "Desc_IronPlateReinforced")],
    old = [ingots, rod, plate, frame].map((f) => ({
      ...{ id: f.name, piece: pieceOf(f.toData()) },
      ...(f === frame && { output: { item: frames.key, rate: 12 } }),
      ...(f === ingots && { limit: 1 }),
    })),
    outputs = { [frame.name]: { output: { item: frames, rate: 12 } }, [ingots.name]: { limit: 1 } },
    network = new Network({ nodes: [ingots, rod, plate, frame].map((factory) => ({ id: factory.name, factory })), links: links.map((l) => ({ ...l, item: Item.of(l.item) })) }),
    expected = solve(old, links),
    solution = network.solve({ nodes: outputs });
  expect(keys(solution)).toMatchObject(keys(expected));
  expect(keys(solution.shortfalls)).toEqual(keys(shortfalls(old, links, expected)));
  expect(solution.shortfalls.length).toBeGreaterThan(0);
  expect(network.shortfalls({ nodes: outputs }, solution)).toEqual(solution.shortfalls);
  expect(network.shortfalls({ nodes: outputs }, { reached: Object.fromEntries(old.map(({ id }) => [id, 1])) })).toEqual([]);
  expect(solution.copies(rod.name)).toEqual(copiesOf(expected.runs[rod.name]));
  expect(() => network.solve({ nodes: { Steel: {} } })).toThrow(/Steel/);
  expect(() => new Network({ nodes: [], links: links.map((l) => ({ ...l, item: Item.of(l.item) })) })).toThrow(/no node/);
});

test("the power lines make the grids", () => {
  const total = rods.analysis.grids.reduce((sum, g) => sum + g.consumption, 0);
  expect(total).toBeCloseTo(rods.analysis.power.consumption);
  // No power line goes from copy to copy.
  const two = row(2);
  expect(two.power.links).toEqual([]);
  expect(two.power.nodes.get("row0")!.net.get(Item.power)).toBeCloseTo(-rods.analysis.power.consumption);
  expect(two.analysis.grids.length).toBe(2 * rods.analysis.grids.length);
  const pole = rods.buildings.find((b) => b.type.startsWith("PowerPole"))!.id,
    wired = two.with({ buildings: [{ id: "line", type: "PowerLine", position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1], wire: [`row0/${pole}`, `row1/${pole}`] }] });
  expect(wired.power.links.map(({ from, to }) => [from, to])).toEqual([["row0", "row1"]]);
  expect(wired.analysis.grids.length).toBe(two.analysis.grids.length - 1);
});

test("draws, lists and changes a factory, also with parts", () => {
  const two = row(2),
    count = (factory: Factory) => factory.countBuildings().reduce((sum, { count }) => sum + count, 0);
  expect(count(two)).toBe(2 * count(rods));
  expect(two.analysis.machines[0].count).toBe(2 * rods.analysis.machines[0].count);
  const plates = Factory.readBlueprint("Plates", bytes("demo/public/blueprints/Reinforced Iron Plates.sbp"));
  expect([rods.upperFloor, plates.upperFloor]).toEqual([upperFloor(rods.toData()), upperFloor(plates.toData())]);
  expect(plates.upperFloor).toBeGreaterThan(6);
  expect(plates.withChainedPower().toData().buildings).toEqual(chainPower(plates.toData()).buildings);
  expect(two.withChainedPower().buildings.some((b) => b.type.startsWith("PowerPole"))).toBe(false);
  expect(plates.analysis.idle.map(({ id }) => id)).toEqual([...idleBelts([...plates.buildings])]);
});

test("two parts can't have the same id", () => {
  expect(() => rods.add({ id: "a", factory: rods }).add({ id: "a", factory: rods })).toThrow(/same id/);
});

describe("the height of a factory", () => {
  const top = (...buildings: Building[]) => new Factory({ buildings }).space.max[1];

  it("is that of its highest building, also of one that is not a box", () => {
    expect(top(new Generator("GeneratorCoal"))).toBeCloseTo(32);
    expect(top(new Building("SpaceElevator"))).toBeCloseTo(52);
    expect(top(new Building("ResourceSink", { at: [0, 1, 0] }))).toBeCloseTo(25);
    expect(top(new Building("CentralStorage", { at: [0, 5, 0] }))).toBeCloseTo(9.4);
    // The origin of a splitter is its middle.
    expect(top(new Splitter({ at: [0, 1, 0] }))).toBeCloseTo(2);
  });

  it("has the top of a lift, a belt that climbs and a beam that stands", () => {
    expect(top(new Lift({ at: [0, 1, 0], height: 8 }))).toBe(10);
    expect(top(new Belt([[0, 1, 0], [16, 5, 0]]))).toBe(6); // prettier-ignore
    expect(top(new Beam([0, 0, 0], [0, 12, 0]))).toBeCloseTo(12);
  });

  it("counts for the designer", () => {
    const high = new Factory({ buildings: [new Generator("GeneratorCoal", { at: [0, 1, 0] })] });
    expect(high.outside("Mk.1")).toHaveLength(1);
    expect(high.outside("Mk.2")).toHaveLength(0);
  });
});
