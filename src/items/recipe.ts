// The recipes of the game, as the apps see them.
import { nameOf } from "../factory/names.js";
import { Item } from "./item.js";
import { RECIPES, isRecipe, powerOf, ratesOf, type MachineType, type RecipeData } from "./recipes.js";

/** A list of items with a number for each, such as an amount or a rate in a minute. */
export type ItemList = [item: Item, amount: number][];

/** What a recipe takes and makes in a minute. */
export function itemRates(recipe: RecipeData, clock?: number, boost?: number): { in: ItemList; out: ItemList } {
  const rates = ratesOf(recipe, clock, boost);
  return { in: itemList(rates.in), out: itemList(rates.out) };
}
const itemList = (list: readonly [key: string, amount: number][]) => list.map(([key, amount]): [Item, number] => [Item.of(key), amount]);

/**
 * A recipe of the game: what a machine takes and makes. Each recipe has exactly one object, so you can compare recipes with `===`. To list the recipes that a
 * machine accepts, read `recipes` of a `Machine`.
 */
export class Recipe {
  private static readonly known = new Map<string, Recipe>();
  /** The class in the game without _C, such as Recipe_IronPlate. */
  readonly key: string;

  private constructor(key: string) {
    this.key = key;
  }
  /** The recipe with a key. One that this library does not know, such as from a mod, has only a name. */
  static of(key: string): Recipe {
    let recipe = Recipe.known.get(key);
    if (!recipe) Recipe.known.set(key, (recipe = new Recipe(key)));
    return recipe;
  }
  /** All recipes for machines. */
  static get all(): Recipe[] {
    return Object.keys(RECIPES).filter(isRecipe).map(Recipe.of);
  }

  private get data(): RecipeData | undefined {
    return isRecipe(this.key) ? RECIPES[this.key] : undefined;
  }
  /** The name in the game. */
  get name(): string {
    return this.data?.name ?? nameOf(this.key);
  }
  /** The type of the machine for it. It is undefined if this library does not know the recipe. */
  get machine(): MachineType | undefined {
    return this.data?.machine as MachineType | undefined;
  }
  /** The seconds for one round. */
  get time(): number {
    return this.data?.time ?? 0;
  }
  /** What one round takes: each item, and how many. */
  get in(): ItemList {
    return itemList(this.data?.in ?? []);
  }
  /** What one round makes. */
  get out(): ItemList {
    return itemList(this.data?.out ?? []);
  }
  /** What it takes and makes in a minute at 100%. `rates` of a Machine has it for its clock speed. */
  get rates(): { in: ItemList; out: ItemList } {
    return this.data ? itemRates(this.data) : { in: [], out: [] };
  }
  /** The power that its machine needs at 100%, in MW. */
  get consumption(): number {
    return this.data ? powerOf(this.data) : 0;
  }
  /** If it is an alternate recipe, which a player finds with a Hard Drive. */
  get isAlternate(): boolean {
    return this.name.startsWith("Alternate");
  }
  /** The key, as in plain data. */
  toJSON(): string {
    return this.key;
  }
  /** The key, as in a file. */
  toString(): string {
    return this.key;
  }
}
