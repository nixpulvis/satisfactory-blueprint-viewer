// The recipes of the game, with their items and the power of the machines. tools/recipes.mjs makes the data.
import raw from "./data/recipes.json" with { type: "json" };

export interface Recipe {
  name: string;
  /** The class of the machine without Build_ and _C, such as ConstructorMk1. */
  machine: string;
  /** The seconds for one round. */
  time: number;
  in: [item: string, count: number][];
  out: [item: string, count: number][];
  /** The power in MW, only if it is different from the power of the machine. */
  mw?: number;
}
const DATA = raw as unknown as {
  items: Record<string, [name: string, fluid?: number, points?: number]>;
  machines: Record<string, [mw: number, exponent: number]>;
  recipes: Record<string, Recipe>;
};

// How the power of a machine grows with its clock speed.
const EXPONENT = 1.321929;

/** What a miner takes from a node. */
export const ORES = ["OreIron", "OreCopper", "Stone", "Coal", "OreGold", "RawQuartz", "Sulfur", "OreBauxite", "OreUranium", "SAM"].map((i) => "Desc_" + i);
export const PURITIES = { impure: 0.5, normal: 1, pure: 2 };
export type Purity = keyof typeof PURITIES;
// What each machine takes from a normal node in a minute, its power, and its items. The data of the recipes does not have these.
const EXTRACTORS: Record<string, [rate: number, mw: number, items: string[]]> = {
  MinerMk1: [60, 5, ORES],
  MinerMk2: [120, 15, ORES],
  MinerMk3: [240, 45, ORES],
  OilPump: [120, 40, ["Desc_LiquidOil"]],
  WaterPump: [120, 20, ["Desc_Water"]],
};
/** The recipe of a machine that takes an item from a node. Water has no purity, thus it is normal. */
export const extraction = (machine: string, item: string, purity: Purity = "normal") => ["Extract", machine, item, purity].join(" ");
for (const [machine, [rate, mw, items]] of Object.entries(EXTRACTORS)) {
  DATA.machines[machine] = [mw, EXPONENT];
  for (const item of items)
    for (const [purity, k] of Object.entries(PURITIES) as [Purity, number][])
      if (item !== "Desc_Water" || k === 1) DATA.recipes[extraction(machine, item, purity)] = { name: DATA.items[item][0], machine, time: 60, in: [], out: [[item, rate * k]] };
}

/** All recipes for machines, and what the miners and the pumps do. The key is the class without _C, such as Recipe_IronPlate_C without its end. */
export const RECIPES = DATA.recipes;
/** The name of an item, from its class without _C, such as Desc_IronPlate. */
export const itemName = (item: string) => DATA.items[item]?.[0] ?? item.replace(/^(Desc|BP)_/, "");
export const isFluid = (item: string) => !!DATA.items[item]?.[1];
/** The points for one of an item in an AWESOME Sink. It is 0 if the sink does not take it: a fluid, or a few items such as Uranium Waste. */
export const sinkPoints = (item: string) => (isFluid(item) ? 0 : (DATA.items[item]?.[2] ?? 0));
/** The power of an AWESOME Sink in MW, while it works. */
export const SINK_POWER = 30;
export const isMachine = (type: string) => type in DATA.machines;

/** The power of a machine at a clock speed, from its power at 100%. */
export const powerAt = (mw: number, clock: number, exponent = EXPONENT) => mw * clock ** exponent;
/** The power of a machine at 100%, in MW. The recipes of some machines have a power of their own (powerOf). */
export const machinePower = (machine: string) => DATA.machines[machine][0];
/** The power of one machine in MW. boost is what Somersloops do: 2 is the double output for four times the power. */
export function powerOf(recipe: Recipe, clock = 1, boost = 1) {
  const [mw, exponent] = DATA.machines[recipe.machine];
  return powerAt(recipe.mw ?? mw, clock, exponent) * boost ** 2;
}

/** Items per minute on a belt or a lift, from Mk.1 to Mk.6. */
export const BELTS = [60, 120, 270, 480, 780, 1200];
/** m³ per minute in a pipe, Mk.1 and Mk.2. */
export const PIPES = [300, 600];
/** The lowest mark that is fast enough. It is 0 if no belt or pipe is. */
export const markFor = (rate: number, fluid = false) => (fluid ? PIPES : BELTS).findIndex((v) => v >= rate - 1e-6) + 1;
