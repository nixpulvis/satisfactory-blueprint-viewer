// What each building of a blueprint does in a minute, and its power.
import type { BuildingData } from "../blueprint/read.js";
import { textOf } from "../blueprint/texts.js";
import type { Limit } from "./balance.js";
import { Item } from "./item.js";
import { isWorker, recipeOf } from "./joined.js";
import { RECIPES, generatorPower, isGenerator, isMachine, powerAt, powerOf, ratesOf } from "./recipes.js";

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

/** What a recipe takes and makes in a minute. */
export function itemRates(...of: Parameters<typeof ratesOf>): Pick<Work, "in" | "out"> {
  const rates = ratesOf(...of),
    items = (list: [string, number][]) => list.map(([key, rate]): [Item, number] => [Item.of(key), rate]);
  return { in: items(rates.in), out: items(rates.out) };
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
