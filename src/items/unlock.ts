// What a player has to unlock in the game before they can build or make something. tools/unlocks.mjs makes the data.
import raw from "./data/unlocks.json" with { type: "json" };
import game from "./data/game.json" with { type: "json" };
import { Recipe } from "./recipe.js";

// For each recipe and each building: the ways to unlock it. One of them is enough, and it needs all in it.
const NEEDS = raw as Record<string, string[][]>;

/**
 * The version of the game that the recipes, the names, the costs and the unlocks of this library were checked against, and the day of that check, such as
 * 2027-01-02.
 */
export const GAME_DATA: Readonly<{ version: string; checked: string }> = game;

/** How a player gets an unlock: with a milestone in the HUB, with research in the MAM, or as an alternate recipe from a Hard Drive. */
export type UnlockKind = "milestone" | "mam" | "alternate";

/**
 * Something that a player unlocks: a milestone, a research in the MAM, or an alternate recipe. Each one has exactly one object, so you can compare them with
 * `===` and keep them in a `Set`.
 */
export class Unlock {
  private static readonly known: ReadonlyMap<string, Unlock> = Unlock.fromData();

  private constructor(
    /** Its group and its name, such as "Tier 3 - Coal Power". For an alternate recipe, it is the key of the recipe. */
    readonly key: string,
    readonly kind: UnlockKind,
    /** The tier, such as "Tier 3", the research tree, such as "Quartz Research", or the type of the machine of an alternate recipe. */
    readonly group: string,
    /** The name in the game, such as "Coal Power". */
    readonly name: string,
  ) {}

  private static fromData(): Map<string, Unlock> {
    const order: UnlockKind[] = ["milestone", "mam", "alternate"],
      all = [...new Set(Object.values(NEEDS).flat(2))].map((key) => {
        if (key.startsWith("Recipe_")) return new Unlock(key, "alternate", Recipe.of(key).machine!, Recipe.of(key).name.replace("Alternate: ", ""));
        const at = key.indexOf(" - "),
          group = key.slice(0, at);
        return new Unlock(key, group.startsWith("Tier ") ? "milestone" : "mam", group, key.slice(at + 3));
      }),
      // The alternate recipes go by name only.
      by = (u: Unlock) => (u.kind === "alternate" ? "" : u.group);
    all.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || by(a).localeCompare(by(b)) || a.name.localeCompare(b.name));
    return new Map(all.map((u) => [u.key, u]));
  }
  /** All of them: the milestones by tier, then the MAM by research tree, and then the alternate recipes by name. */
  static get all(): Unlock[] {
    return [...Unlock.known.values()];
  }
  /** The one with a key, if there is one. */
  static of(key: string): Unlock | undefined {
    return Unlock.known.get(key);
  }
  /** The ways to unlock a recipe or a type of building. One way is enough, and it needs all in it. It is empty for what a player has from the start. */
  static waysTo(what: Recipe | string): Unlock[][] {
    return (Object.hasOwn(NEEDS, String(what)) ? NEEDS[String(what)] : []).map((way) => way.map((key) => Unlock.of(key)!));
  }
  /**
   * If a player who has these can build a type of building, or use a recipe: for a recipe, they need its machine too. What the library does not know, such as a
   * recipe of a mod, counts as unlocked.
   */
  static has(unlocked: ReadonlySet<Unlock>, what: Recipe | string): boolean {
    const ways = Unlock.waysTo(what),
      machine = what instanceof Recipe ? what.machine : undefined;
    return (!ways.length || ways.some((way) => way.every((one) => unlocked.has(one)))) && (!machine || Unlock.has(unlocked, machine));
  }

  /** The recipes for machines that it unlocks, alone or together with others. */
  get recipes(): Recipe[] {
    return this.unlocks.filter((key) => key.startsWith("Recipe_")).map(Recipe.of);
  }
  /** The types of buildings that it unlocks, alone or together with others. */
  get buildings(): string[] {
    return this.unlocks.filter((key) => !key.startsWith("Recipe_"));
  }
  private get unlocks(): string[] {
    return Object.keys(NEEDS).filter((key) => NEEDS[key].some((way) => way.includes(this.key)));
  }
  /** The phase of the Space Elevator that a player completes before this milestone, from 1 to 4. It is undefined for a milestone without one, and for all else. */
  get phase(): number | undefined {
    const tier = this.kind === "milestone" ? Number(this.group.slice(5)) : 0;
    // Each of the first phases opens two tiers, from Tier 3 on.
    return tier > 2 ? Math.floor((tier - 1) / 2) : undefined;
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
