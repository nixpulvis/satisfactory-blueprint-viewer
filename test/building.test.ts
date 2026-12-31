import { describe, expect, it } from "vitest";
import { Building, Factory, Machine, Splitter } from "../src/factory/index.js";
import { Model } from "../src/model/index.js";
import { Item, RECIPES, burning, extraction } from "../src/plan/index.js";
import { isMachine } from "../src/plan/recipes.js";
import { keys } from "./keys.js";

const near = (v: number[]) => v.map((n) => expect.closeTo(n, 6));

describe("Machine", () => {
  it("knows its recipes, its rates and its power", () => {
    const m = new Machine("AssemblerMk1", { recipe: "Recipe_IronPlateReinforced", clock: 2, somersloops: 2 });
    expect(m.name).toBe("Assembler");
    expect(m.recipes).toContain("Recipe_IronPlateReinforced");
    expect(keys(m.rates)).toEqual({
      in: [
        ["Desc_IronPlate", 60],
        ["Desc_IronScrew", 120],
      ],
      out: [["Desc_IronPlateReinforced", 20]],
    });
    expect(m.consumption).toBeCloseTo(15 * 2 ** 1.321929 * 4);
    expect([m.powerShards, m.somersloops, m.somersloopSlots]).toEqual([2, 2, 2]);
    expect(m.size).toEqual({ width: 9, length: 16, height: 11 });
  });
  it("has the places of its belts and pipes where it stands", () => {
    const at = (turns: number) => new Machine("OilRefinery", { at: [10, 1, 20], turns, recipe: "Recipe_Plastic" }).ports,
      [oil, turned] = [at(0), at(2)].map((ports) => ports.find((p) => p.pipe && !p.out)!);
    expect(oil.item!.key).toBe("Desc_LiquidOil");
    expect(at(0).find((p) => p.pipe && p.out)!.item!.key).toBe("Desc_HeavyOilResidue");
    expect(at(0).find((p) => !p.pipe && !p.out)!.item).toBeUndefined();
    // Each item has an input of its own.
    const inputs = new Machine("ManufacturerMk1", { recipe: "Recipe_Computer" }).ports.filter((p) => !p.out);
    expect(inputs.map((p) => p.item?.name)).toEqual(
      RECIPES.Recipe_Computer.in
        .map(([key]) => Item.of(key).name)
        .concat(Array(4).fill(undefined))
        .slice(0, 4),
    );
    expect(turned.at).toEqual(near([20 - oil.at[0], oil.at[1], 40 - oil.at[2]]));
    expect(turned.way).toEqual(near([-oil.way[0], 0, -oil.way[2]]));
  });
  it("tells which way each port goes", () => {
    const outs = (b: Building) => b.ports.map((p) => p.out);
    expect(new Set(outs(new Building("PipelineJunction_Cross")))).toEqual(new Set([undefined]));
    expect(outs(new Splitter()).filter((out) => out)).toHaveLength(3);
    expect(new Machine("GeneratorCoal").ports.map((p) => p.out)).toEqual([false, false]);
    expect(new Machine("WaterPump").ports.map((p) => p.out)).toEqual([true]);
  });
  it("can be a miner, a pump or a generator", () => {
    const miner = new Machine("MinerMk1", { recipe: extraction("MinerMk1", "Desc_OreIron") });
    expect(keys(miner.rates.out)).toEqual([["Desc_OreIron", 60]]);
    // It has no choice, thus nobody has to set it.
    expect(keys(new Machine("WaterPump").rates.out)).toEqual([["Desc_Water", 120]]);
    const coal = new Machine("GeneratorCoal", { recipe: burning("GeneratorCoal", "Desc_Coal"), clock: 2 });
    expect([coal.production, coal.consumption]).toEqual([150, 0]);
  });
  it("can't be wrong", () => {
    expect(() => new Machine("SmelterMk1", { recipe: "Recipe_Screw" })).toThrow("Smelter has no recipe Screw.");
    expect(() => new Machine("SmelterMk1", { clock: 3 })).toThrow("from 1% to 250%");
    expect(() => new Machine("SmelterMk1", { somersloops: 2 })).toThrow("room for 1");
    expect(() => new Building("SmelterMk1")).toThrow("new Machine");
    expect(() => new Machine("PowerPoleMk1" as never)).toThrow('new Building("PowerPoleMk1")');
  });
  it("has a type for each building with a recipe", () => {
    for (const type of new Set(Object.values(RECIPES).map((r) => r.machine))) expect(new Machine(type as never).recipes.length, type).toBeGreaterThan(0);
    expect(isMachine("PowerPoleMk1")).toBe(false);
  });
});

describe("Building", () => {
  it("is plain data to a factory, and a factory gives buildings and machines", () => {
    const pole = new Building("PowerPoleMk1", { id: "pole" }),
      data = { id: "smelter", type: "SmelterMk1", position: [8, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] } as const,
      factory = new Factory({ buildings: [pole, { ...data, position: [8, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] }] });
    expect(factory.buildings[0]).toBe(pole);
    expect(factory.buildings[1]).toBeInstanceOf(Machine);
    expect(JSON.parse(JSON.stringify(factory.buildings[1]))).toEqual(data);
    // Also after a change, and in a part of a larger one.
    const changed = new Factory().add({ id: "a", factory: factory.withSettings(() => ({ recipe: "Recipe_IngotIron" })), at: [0, 0, 8] }).flat.buildings[1];
    expect(changed).toBeInstanceOf(Machine);
    expect(keys((changed as Machine).rates.out)).toEqual([["Desc_IronIngot", 30]]);
  });
  it("has an id of its own, and a size from its model", () => {
    expect(new Building("PowerPoleMk1").id).not.toBe(new Building("PowerPoleMk1").id);
    expect(new Building("PowerPoleMk1").size.height).toBeCloseTo(7);
    expect(new Building("PowerPoleMk1", { at: [1, 2, 3] }).tip).toEqual(near([1, 9, 3]));
    // Only what a player can stretch takes a height.
    expect(() => new Building("StorageContainerMk1", { height: 8 })).toThrow("takes no height");
    // @ts-expect-error A machine has one size.
    expect(() => new Machine("ConstructorMk1", { height: 5 })).toThrow("one size");
    expect(new Building("Ladder", { height: 8 }).size.height).toBeCloseTo(8);
  });
  it("draws itself at its place", () => {
    const model = new Model(undefined as never),
      group = new Building("StorageContainerMk2", { at: [5, 0, 0], turns: 1 }).draw(model);
    expect(group.parent).toBe(model.root);
    expect(group.children[0].position.toArray()).toEqual([5, 0, 0]);
  });
});

describe("the settings of a machine after new", () => {
  it("takes what the game has, and nothing else", () => {
    const m = new Machine("ConstructorMk1");
    expect(m.recipe).toBeUndefined();
    m.recipe = "Recipe_IronPlate";
    m.clock = 2.5;
    m.somersloops = 1;
    expect(keys(m.rates.out)).toEqual([["Desc_IronPlate", 100]]);
    expect(() => (m.recipe = "Recipe_Plastic")).toThrow("Constructor has no recipe Plastic");
    expect(() => (m.clock = 3)).toThrow(RangeError);
    expect(() => (m.somersloops = 2)).toThrow("room for 1");
    // Nothing of that changed it, and a copy has all.
    expect({ ...m }).toMatchObject({ recipe: "Recipe_IronPlate", clock: 2.5, boost: 2 });
    expect(structuredClone({ ...m })).toMatchObject({ recipe: "Recipe_IronPlate", clock: 2.5 });
    m.recipe = undefined;
    expect(keys(m.rates.out)).toEqual([]);
  });

  it("does not change in a factory, which has its results already", () => {
    const m = new Machine("SmelterMk1", { recipe: "Recipe_IngotIron" }),
      factory = new Factory({ buildings: [m] });
    expect(() => (m.clock = 2)).toThrow("is in a factory");
    expect(() => (m.somersloops = 1)).toThrow("is in a factory");
    expect(factory.withSettings(() => ({ clock: 2 })).machines[0].clock).toBe(2);
    // What it does not have is an error there too.
    expect(() => factory.withSettings(() => ({ clock: 3 }))).toThrow("from 1% to 250%");
    expect(() => factory.withSettings(() => ({ recipe: "Recipe_Plastic" }))).toThrow("no recipe Plastic");
    expect(() => factory.withSettings(() => ({ somersloops: 2 }))).toThrow("room for 1");
    expect(m.clock).toBeUndefined();
  });
});

describe("what all buildings have", () => {
  it("knows the power that it needs, also if it is no machine", () => {
    expect(new Building("StreetLight").consumption).toBe(1);
    expect(new Building("TrainStation").consumption).toBe(50);
    expect(new Building("ResourceSink").consumption).toBe(30);
    expect(new Building("PowerPoleMk1").consumption).toBe(0);
    expect(new Machine("ConstructorMk1").consumption).toBe(0);
    expect(new Machine("ConstructorMk1", { recipe: "Recipe_IronPlate" }).consumption).toBe(4);
  });

  it("knows where a Power Line joins it, as it is turned", () => {
    const [plain] = new Building("ResourceSink").powerConnectors,
      [turned] = new Building("ResourceSink", { at: [10, 0, 0], turns: 2 }).powerConnectors;
    expect(turned).toEqual([expect.closeTo(10 - plain[0], 6), plain[1], expect.closeTo(-plain[2], 6)]);
    expect(new Building("Railing_01").powerConnectors).toEqual([]);
  });

  it("says if its shape is a guess", () => {
    expect(new Building("ConveyorWallHole").isGuess).toBe(true);
    expect(new Machine("ConstructorMk1").isGuess).toBe(false);
  });
});
