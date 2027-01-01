import { expect, test } from "vitest";
import { Belt, Building, Factory, Item, Machine, Merger, Recipe, SmartSplitter, Splitter, type Factory as AnyFactory } from "../src/factory/index.js";

const IRON = Item.of("Desc_IronIngot"),
  COPPER = Item.of("Desc_CopperIngot"),
  ROD = Item.of("Desc_IronRod");
const smelter = (recipe: string, x = 0) => new Machine("SmelterMk1", { at: [x, 0, 0], recipe: Recipe.of(`Recipe_${recipe}`) });
const constructor = (recipe: string | undefined, x = 0, z = 60) =>
  new Machine("ConstructorMk1", { at: [x, 0, z], recipe: recipe ? Recipe.of(`Recipe_${recipe}`) : undefined, clock: 2 });
const factoryOf = (...buildings: Building[]) => new Factory({ buildings });
const kinds = ({ analysis }: AnyFactory) => analysis.problems.map(({ kind, items, buildings }) => [kind, items.map((i) => i.name).join(), buildings.length]);
const efficiencies = ({ analysis }: AnyFactory, ...some: Building[]) => some.map((b) => analysis.of(b).efficiency);

test("machines stop if the item on the belt is the wrong one", () => {
  const [from, to] = [smelter("IngotCopper"), constructor("IronRod")],
    belt = new Belt(from, to),
    factory = factoryOf(from, to, belt),
    { analysis } = factory,
    good = factoryOf(smelter("IngotIron"), constructor("IronRod"));
  expect(good.ports.length).toBe(4);
  expect(efficiencies(factory, from, to)).toEqual([0, 0]);
  expect(analysis.of(from).out.get(COPPER)).toBe(0);
  expect(analysis.of(belt).flow?.perMinute).toBe(0);
  expect([...analysis.net]).toEqual([]);
  expect(analysis.power.consumption).toBe(0);
  expect(kinds(factory)).toEqual([["wrong item", "Copper Ingot", 1], ["no input", "Iron Ingot", 1], ["no output", "Copper Ingot", 1]]); // prettier-ignore
  expect(analysis.problems[0].buildings).toEqual([factory.buildings[1]]);
  expect(analysis.of(from).problems.map(({ text }) => text)).toEqual(["1 machine has no place for its Copper Ingot, so it stops."]);
  // The openings stay, so that a connection to them stays too.
  expect(factory.ports.map(({ out, items }) => [out, items.map((i) => i.key)])).toEqual([[false, ["Desc_OreCopper"]], [true, ["Desc_IronRod"]]]); // prettier-ignore
});

test("the right item on the belt is no problem", () => {
  const [from, to] = [smelter("IngotIron"), constructor("IronRod")],
    factory = factoryOf(from, to, new Belt(from, to));
  expect(efficiencies(factory, from, to)).toEqual([1, 1]);
  expect(factory.analysis.problems).toEqual([]);
  expect(factory.analysis.net.get(ROD)).toBe(30);
});

test("a wrong item blocks a belt with two items", () => {
  const [iron, copper, rods] = [smelter("IngotIron"), smelter("IngotCopper", 20), constructor("IronRod", 10)],
    merger = new Merger({ at: [10, 1, 30] }),
    factory = factoryOf(iron, copper, rods, merger, new Belt(iron, merger), new Belt(copper, merger), new Belt(merger, rods));
  expect(efficiencies(factory, iron, copper, rods)).toEqual([0, 0, 0]);
  expect(kinds(factory)[0]).toEqual(["wrong item", "Copper Ingot", 1]);
});

/** Iron and copper come together, and part again at a splitter: to the left are the rods, and to the right is the wire. */
const sorted = (splitter: Splitter) => {
  const [iron, copper, rods, wire] = [smelter("IngotIron"), smelter("IngotCopper", 20), constructor("IronRod", 30), constructor("Wire", -10)],
    merger = new Merger({ at: [10, 1, 20] }),
    [left, right] = ["Output3", "Output2"].map((name) => splitter.outputs.find((p) => p.name === name)!),
    factory = factoryOf(
      ...[iron, copper, rods, wire, merger, splitter],
      ...[new Belt(iron, merger), new Belt(copper, merger), new Belt(merger, splitter), new Belt(left, rods), new Belt(right, wire)],
    );
  return { factory, machines: [iron, copper, rods, wire] };
};
test("a splitter without rules sends wrong items to both sides", () => {
  const { factory, machines } = sorted(new Splitter({ at: [10, 1, 35] }));
  expect(efficiencies(factory, ...machines)).toEqual([0, 0, 0, 0]);
});
test("a Smart Splitter keeps the items apart", () => {
  const { factory, machines } = sorted(new SmartSplitter({ at: [10, 1, 35], center: "none", left: IRON, right: COPPER }));
  expect(factory.analysis.problems.filter(({ kind }) => !/too (little|much)/.test(kind))).toEqual([]);
  expect(efficiencies(factory, ...machines).every((v) => v > 0)).toBe(true);
});

test("a machine without a recipe stops nothing", () => {
  const [from, to] = [smelter("IngotCopper"), constructor(undefined)],
    factory = factoryOf(from, to, new Belt(from, to));
  expect(efficiencies(factory, from, to)).toEqual([1, 0]);
  expect(kinds(factory)).toEqual([["no recipe", "", 1]]);
});

test("an open input can bring what the belt does not", () => {
  const rods = constructor("IronRod", 0, 0),
    plates = new Machine("AssemblerMk1", { at: [0, 0, 60], recipe: Recipe.of("Recipe_IronPlateReinforced") }),
    screws = new Machine("ConstructorMk1", { at: [0, 0, 0], recipe: Recipe.of("Recipe_Screw") }),
    good = factoryOf(screws, plates, new Belt(screws, plates.inputs[0])),
    bad = factoryOf(rods, plates, new Belt(rods, plates.inputs[0]));
  expect(good.analysis.problems.map(({ kind }) => kind)).not.toContain("no input");
  // Two parts can't come through the one opening that is left.
  expect(efficiencies(bad, rods, plates)).toEqual([0, 0]);
});

test("the sink has what comes in, and only takes what has points", () => {
  const from = smelter("IngotIron"),
    sink = new Building("ResourceSink", { at: [0, 0, 36] }),
    factory = factoryOf(from, sink, new Belt(from, sink));
  expect(factory.analysis.of(sink).in.get(IRON)).toBe(30);
  expect(factory.analysis.problems).toEqual([]);
});

test("of tells if a building is not in the factory", () => {
  expect(() => factoryOf().analysis.of(smelter("IngotIron"))).toThrow("is not in this factory");
});

test("a slower belt limits the speed", () => {
  const from = smelter("IngotIron"),
    to = constructor("IronRod"),
    { analysis } = factoryOf(from, to, new Belt(from, to));
  expect(analysis.mostSpeed()).toBe(1.25);
  const fast = new Machine("ConstructorMk1", { recipe: Recipe.of("Recipe_Screw") });
  const screws = factoryOf(fast, new Belt(fast.outputs[0], [0, 1, 30]));
  expect([screws.analysis.mostSpeed(), screws.analysis.mostSpeed({ belt: 1 })]).toEqual([2.5, 1.5]);
});
