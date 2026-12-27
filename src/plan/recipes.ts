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
  items: Record<string, [name: string, fluid?: number]>;
  machines: Record<string, [mw: number, exponent: number]>;
  recipes: Record<string, Recipe>;
};

/** All recipes for machines. The key is the class without _C, such as Recipe_IronPlate_C without its end. */
export const RECIPES = DATA.recipes;
/** The name of an item, from its class without _C, such as Desc_IronPlate. */
export const itemName = (item: string) => DATA.items[item]?.[0] ?? item.replace(/^(Desc|BP)_/, "");
export const isFluid = (item: string) => !!DATA.items[item]?.[1];
export const isMachine = (type: string) => type in DATA.machines;

/** The power of one machine in MW. boost is what Somersloops do: 2 is the double output for four times the power. */
export function powerOf(recipe: Recipe, clock = 1, boost = 1) {
  const [mw, exponent] = DATA.machines[recipe.machine];
  return (recipe.mw ?? mw) * clock ** exponent * boost ** 2;
}

/** Items per minute on a belt or a lift, from Mk.1 to Mk.6. */
export const BELTS = [60, 120, 270, 480, 780, 1200];
/** m³ per minute in a pipe, Mk.1 and Mk.2. */
export const PIPES = [300, 600];
/** The lowest mark that is fast enough. It is 0 if no belt or pipe is. */
export const markFor = (rate: number, fluid = false) => (fluid ? PIPES : BELTS).findIndex((v) => v >= rate - 1e-6) + 1;
