// What a machine makes, a miner takes from the ground, or a generator burns.
import { nameOf } from "../blueprint/names.js";
import { Item } from "./item.js";
import { PURITIES, RECIPES, burning, extraction, generatorPower, powerOf, ratesOf, type MachineType, type Purity, type RecipeData } from "./recipes.js";

/** Items with a number for each, such as how many, or a rate in a minute. */
export type ItemList = [item: Item, amount: number][];

/** What a recipe takes and makes in a minute. */
export function itemRates(recipe: RecipeData, clock?: number, boost?: number): { in: ItemList; out: ItemList } {
  const rates = ratesOf(recipe, clock, boost);
  return { in: itemList(rates.in), out: itemList(rates.out) };
}
const itemList = (list: readonly [key: string, amount: number][]) => list.map(([key, amount]): [Item, number] => [Item.of(key), amount]);

/**
 * A recipe of the game: what a machine takes and makes. What a miner or a pump takes from the ground is one too, and so is what a generator burns. There is one
 * object for each, thus two of them are the same recipe if they are ===. `recipes` of a Machine has all that it can be set to.
 */
export class Recipe {
  private static readonly known = new Map<string, Recipe>();
  /** The class in the game without _C, such as Recipe_IronPlate. What a miner takes and what a generator burns have a key of their own. */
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
  /** All recipes for machines, what the miners and the pumps do, and what the generators burn. */
  static get all(): Recipe[] {
    return Object.keys(RECIPES).map(Recipe.of);
  }
  /** What a miner, a pump or a Resource Well Extractor takes from a node, such as `Recipe.extract("MinerMk1", Item.of("Desc_OreIron"), "pure")`. */
  static extract(machine: MachineType, item: Item, purity: Purity = "normal"): Recipe {
    return existing(extraction(machine, item.key, purity), `${nameOf(machine)} takes no ${item.name} from a node with the purity ${purity}.`);
  }
  /** What a generator does with a fuel, such as `Recipe.burn("GeneratorCoal", Item.of("Desc_Coal"))`. */
  static burn(generator: MachineType, fuel: Item): Recipe {
    return existing(burning(generator, fuel.key), `${nameOf(generator)} does not burn ${fuel.name}.`);
  }
  /** How much more or less than a normal node each purity gives. */
  static readonly purities: Readonly<Record<Purity, number>> = PURITIES;

  private get data(): RecipeData | undefined {
    return Object.hasOwn(RECIPES, this.key) ? RECIPES[this.key] : undefined;
  }
  /** The name in the game. What is burned or comes from the ground has the name of its item. */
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
  /** The power that its generator makes at 100%, in MW. It is 0 for all recipes that are not a fuel. */
  get production(): number {
    return generatorPower(this.machine ?? "");
  }
  /** If it is an alternate recipe, which a player finds with a Hard Drive. */
  get isAlternate(): boolean {
    return this.name.startsWith("Alternate");
  }
  /** The key, as in plain data. */
  toJSON(): string {
    return this.key;
  }
}
function existing(key: string, error: string): Recipe {
  if (!Object.hasOwn(RECIPES, key)) throw new Error(error);
  return Recipe.of(key);
}
