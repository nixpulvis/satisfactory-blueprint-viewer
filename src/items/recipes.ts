// The recipes of the game, with their items and the power of the machines. tools/recipes.mjs makes the data.
import raw from "./data/recipes.json" with { type: "json" };

/** A recipe as in the data. The apps have the class Recipe. */
export interface RecipeData {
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
  generators: Record<string, { mw: number; water: number; fuels: [item: string, perMinute: number, left?: [item: string, count: number]][] }>;
  recipes: Record<string, RecipeData>;
};

// How the power of a machine grows with its clock speed.
const EXPONENT = 1.321929;

/** The keys of the recipes of the game. RECIPES also has what the miners take and what the generators burn, so that the numbers work the same way for all. */
const IN_GAME = new Set(Object.keys(DATA.recipes));
/** If a key is of a recipe of the game. */
export const isRecipe = (key: string) => IN_GAME.has(key);

/** What a miner takes from a node. */
export const ORES = ["OreIron", "OreCopper", "Stone", "Coal", "OreGold", "RawQuartz", "Sulfur", "OreBauxite", "OreUranium", "SAM"].map((i) => "Desc_" + i);
/** How much more or less than a normal node each purity gives. */
export const PURITIES = { impure: 0.5, normal: 1, pure: 2 };
/** The purity of a resource node. */
export type Purity = keyof typeof PURITIES;
// What each machine takes from a normal node in a minute, its power, and its items. The data of the recipes does not have these.
const EXTRACTORS: Record<string, [rate: number, mw: number, items: string[]]> = {
  MinerMk1: [60, 5, ORES],
  MinerMk2: [120, 15, ORES],
  MinerMk3: [240, 45, ORES],
  OilPump: [120, 40, ["Desc_LiquidOil"]],
  WaterPump: [120, 20, ["Desc_Water"]],
  // On the sub-nodes of a resource well. The pressurizer in its middle has all of the power.
  FrackingExtractor: [60, 0, ["Desc_NitrogenGas", "Desc_LiquidOil", "Desc_Water"]],
};
/** The key in RECIPES of what a machine takes from a node. Water from a pump has no purity, thus it is normal. */
export const extraction = (machine: string, item: string, purity: Purity = "normal") => ["Extract", machine, item, purity].join(" ");
for (const [machine, [rate, mw, items]] of Object.entries(EXTRACTORS)) {
  DATA.machines[machine] = [mw, EXPONENT];
  for (const item of items)
    for (const [purity, k] of Object.entries(PURITIES) as [Purity, number][])
      if (machine !== "WaterPump" || k === 1) DATA.recipes[extraction(machine, item, purity)] = { name: DATA.items[item][0], machine, time: 60, in: [], out: [[item, rate * k]] };
}

/** What a Resource Well Pressurizer does. It only needs power, and its clock speed is the one of all extractors of its well. */
export const PRESSURIZE = "Extract FrackingSmasher";
DATA.machines.FrackingSmasher = [150, EXPONENT];
DATA.recipes[PRESSURIZE] = { name: "Resource Well Pressurizer", machine: "FrackingSmasher", time: 60, in: [], out: [] };

/** The key in RECIPES of a generator that burns a fuel. */
export const burning = (generator: string, fuel: string) => ["Burn", generator, fuel].join(" ");
for (const [machine, { water, fuels }] of Object.entries(DATA.generators))
  for (const [fuel, rate, left] of fuels)
    DATA.recipes[burning(machine, fuel)] = {
      name: DATA.items[fuel][0],
      machine,
      time: 60,
      in: [[fuel, rate], ...(water ? [["Desc_Water", water] as [string, number]] : [])],
      out: left ? [[left[0], left[1] * rate]] : [],
    };

/** All recipes for machines, what the miners and the pumps do, and what the generators burn. The key of a recipe is its class without _C, such as Recipe_IronPlate. */
export const RECIPES = DATA.recipes;
/** The names of items that no recipe has, but that a building can cost. */
const NOT_MADE: Record<string, string> = { Desc_WAT1: "Somersloop", Desc_WAT2: "Mercer Sphere" };
/** The name of an item, from its class without _C, such as Desc_IronPlate. */
export const itemName = (item: string) => DATA.items[item]?.[0] ?? NOT_MADE[item] ?? item.replace(/^(Desc|BP)_/, "");
/** If an item is a fluid or a gas, so that it needs a pipe. */
export const isFluid = (item: string) => !!DATA.items[item]?.[1];
/** The points for one of an item in an AWESOME Sink. It is 0 if the sink does not take it: a fluid, or a few items such as Uranium Waste. */
export const sinkPoints = (item: string) => (isFluid(item) ? 0 : (DATA.items[item]?.[2] ?? 0));
/** The power of an AWESOME Sink in MW, while it works. */
export const SINK_POWER = 30;
/** The miners, the pumps and the Resource Well Extractor, which extract a resource from a node. */
export type ExtractorType = "MinerMk1" | "MinerMk2" | "MinerMk3" | "WaterPump" | "OilPump" | "FrackingExtractor";
/** The buildings that make power from a fuel. */
export type GeneratorType = "GeneratorBiomass_Automated" | "GeneratorCoal" | "GeneratorFuel" | "GeneratorNuclear";
/** The machines that have a recipe, and the Resource Well Pressurizer. */
export type MachineType =
  | "SmelterMk1"
  | "FoundryMk1"
  | "ConstructorMk1"
  | "AssemblerMk1"
  | "ManufacturerMk1"
  | "OilRefinery"
  | "Packager"
  | "Blender"
  | "HadronCollider"
  | "Converter"
  | "QuantumEncoder"
  | "FrackingSmasher";
export const EXTRACTOR_TYPES = Object.keys(EXTRACTORS) as ExtractorType[];
export const GENERATOR_TYPES = Object.keys(DATA.generators) as GeneratorType[];
/** If a type of building takes something from a node. */
export const isExtractor = (type: string) => Object.hasOwn(EXTRACTORS, type);
/** If a type of building has a clock speed and needs power for it: a machine or an extractor. */
export const isMachine = (type: string) => Object.hasOwn(DATA.machines, type);
/** If a type of building makes power from a fuel. */
export const isGenerator = (type: string) => Object.hasOwn(DATA.generators, type);
/** The power that a generator makes in MW. It grows evenly with the clock speed, and so does what it burns. */
export const generatorPower = (type: string, clock = 1) => (isGenerator(type) ? DATA.generators[type].mw * clock : 0);
/** What a machine, an extractor or a generator can be set to: its keys in RECIPES, by name, with the alternate ones last. */
export function recipesOf(type: string): string[] {
  const alternate = (r: string) => +RECIPES[r].name.startsWith("Alternate");
  return Object.keys(RECIPES)
    .filter((r) => RECIPES[r].machine === type)
    .sort((a, b) => alternate(a) - alternate(b) || RECIPES[a].name.localeCompare(RECIPES[b].name));
}

/** The highest clock speed, with three Power Shards. The lowest one is 1%. */
export const MOST_CLOCK = 2.5;
/** The lowest clock speed, 1%. */
export const LEAST_CLOCK = 0.01;
/** The Power Shards that a clock speed needs. */
export const shardsFor = (clock: number) => Math.min(3, Math.max(0, Math.ceil((clock - 1) / 0.5 - 1e-6)));
// How many Somersloops fit in each machine: https://satisfactory.wiki.gg/wiki/Production_Amplifier. The others take none.
const SLOOPS: Record<string, number> = {
  SmelterMk1: 1,
  ConstructorMk1: 1,
  AssemblerMk1: 2,
  FoundryMk1: 2,
  OilRefinery: 2,
  Converter: 2,
  ManufacturerMk1: 4,
  Blender: 4,
  HadronCollider: 4,
  QuantumEncoder: 4,
};
/** The number of Somersloops that fit in a type of machine. */
export const somersloopSlots = (type: string) => (Object.hasOwn(SLOOPS, type) ? SLOOPS[type] : 0);
/** The Somersloops in a machine, from how much more it makes (boostOf). */
export const somersloopsIn = (type: string, boost = 1) => Math.round((boost - 1) * somersloopSlots(type));
/** How much more a machine makes with some Somersloops: 2 is the double, with all of its slots full. */
export const boostOf = (type: string, somersloops: number) => 1 + (somersloopSlots(type) ? somersloops / somersloopSlots(type) : 0);

/** The power of a machine at a clock speed, from its power at 100%. */
export const powerAt = (mw: number, clock: number, exponent = EXPONENT) => mw * clock ** exponent;
/** The power of a machine at 100%, in MW. The recipes of some machines have a power of their own (powerOf). */
export const machinePower = (machine: string) => DATA.machines[machine][0];
/** The power that one machine needs in MW. A generator needs none. boost is what Somersloops do: 2 is the double output for four times the power. */
export function powerOf(recipe: RecipeData, clock = 1, boost = 1) {
  if (isGenerator(recipe.machine)) return 0;
  const [mw, exponent] = DATA.machines[recipe.machine];
  return powerAt(recipe.mw ?? mw, clock, exponent) * boost ** 2;
}

/** What a recipe takes and makes in a minute, at a clock speed and with Somersloops. */
export function ratesOf({ time, in: needs, out }: RecipeData, clock = 1, boost = 1) {
  const rates = (list: RecipeData["in"], k: number) => list.map(([item, n]): [item: string, perMinute: number] => [item, ((n * 60) / time) * clock * k]);
  return { in: rates(needs, 1), out: rates(out, boost) };
}

/** Items per minute on a belt or a lift, from Mk.1 to Mk.6. */
export const BELTS = [60, 120, 270, 480, 780, 1200];
/** m³ per minute in a pipe, Mk.1 and Mk.2. */
export const PIPES = [300, 600];
/** The lowest mark that is fast enough. It is 0 if no belt or pipe is. */
export const markFor = (rate: number, fluid = false) => (fluid ? PIPES : BELTS).findIndex((v) => v >= rate - 1e-6) + 1;

/** Format a number as the apps show it. Small numbers have up to two digits after the point, and large numbers have none. */
export const numberFormat = (v: number) => (Math.abs(v) >= 1000 ? Math.round(v) : +v.toFixed(Math.abs(v) < 10 ? 2 : 1)).toLocaleString("en-US");
/** A rate as text, such as 30/min or 30 m³/min. */
export const perMinute = (rate: number, fluid: boolean) => numberFormat(rate) + (fluid ? " m³/min" : "/min");
