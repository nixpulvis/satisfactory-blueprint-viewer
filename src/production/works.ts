// What each building of a factory does in a minute, and its power.
import type { BuildingData } from "../factory/building-data.js";
import { textOf } from "../factory/texts.js";
import type { Limit } from "./balance.js";
import type { Item } from "../items/item.js";
import { isWorker, recipeOf } from "./joined.js";
import { itemRates } from "../items/recipe.js";
import { RECIPES, generatorPower, isGenerator, isMachine, powerAt, powerOf } from "../items/recipes.js";

export interface Work {
  /** What it takes and makes in a minute. A machine that waits moves less than at its full speed. */
  in: [item: Item, perMinute: number][];
  out: [item: Item, perMinute: number][];
  /** The part of the time that it works, from 0 to 1. */
  efficiency: number;
  /** The power in MW, on average: what it needs, and what a generator makes. */
  consumption: number;
  production: number;
}

/** The power that a building needs while it works, in MW. A machine without a recipe needs none. For lamps, stations and all others, it is what the game says about them. */
export function consumptionOf(b: BuildingData): number {
  const recipe = isWorker(b) ? RECIPES[recipeOf(b) ?? ""] : undefined;
  if (recipe) return powerOf(recipe, b.clock, b.boost);
  return isMachine(b.type) || isGenerator(b.type) ? 0 : powerAt(textOf(b)?.needs ?? 0, b.clock ?? 1);
}

/** Each building that takes, makes or needs something, by its id. */
export function worksOf(buildings: BuildingData[], limits: ReadonlyMap<string, Limit>): Map<string, Work> {
  const works = new Map<string, Work>();
  for (const b of buildings) {
    const recipe = isWorker(b) ? RECIPES[recipeOf(b) ?? ""] : undefined,
      { clock = 1, boost = 1 } = b,
      efficiency = limits.get(b.id)?.efficiency ?? 1,
      production = generatorPower(b.type, clock) * efficiency,
      consumption = consumptionOf(b) * (recipe ? efficiency : 1);
    if (recipe || consumption || production)
      works.set(b.id, { ...(recipe ? itemRates(recipe, clock * efficiency, boost) : { in: [], out: [] }), efficiency, consumption, production });
  }
  return works;
}
