// How the belts and the pipes of a factory join its machines.
import type { BuildingData, End, OutputRule } from "../factory/building-data.js";
import { markOf } from "../factory/marks.js";
import { BELTS, PIPES, PRESSURIZE, RECIPES, burning, extraction, isGenerator, isMachine, type RecipeData } from "../items/recipes.js";

export type Place = [id: string, end: string];
export const keyOf = (id: string, name: string) => id + "\n" + name;

// The one opening of a machine that takes something from the ground has a general name.
const PUMPS = /^(WaterPump|OilPump|Miner|Fracking)/;
/** If items or fluids come out of a building at an end with this name. */
export const isOutAt = (b: BuildingData, name: string) => (/^ConveyorAny/.test(name) ? name.endsWith("1") : /out/i.test(name) || PUMPS.test(b.type));
export const isOut = (b: BuildingData, e: End) => isOutAt(b, e.name);
export const isSink = (b: BuildingData) => b.type === "ResourceSink";

export const isPipe = ({ type }: BuildingData) => /^Pipeline(MK2)?(_NoIndicator)?$/.test(type);
/** A belt, a lift or a pipe. */
export const isLine = (b: BuildingData) => /^Conveyor(Belt|Lift)/.test(b.type) || isPipe(b);
/** The most that a belt, a lift or a pipe carries in a minute. It is undefined for a mark that the game does not have. */
export const speedOf = (b: BuildingData): number | undefined => (isPipe(b) ? PIPES : BELTS)[markOf(b) - 1];
export const isJunction = ({ type }: BuildingData) => type.startsWith("PipelineJunction");
/** A splitter, a merger or a junction. */
export const isJoint = (b: BuildingData) => b.type.startsWith("ConveyorAttachment") || isJunction(b);
export const isStore = ({ type }: BuildingData) => /^(StorageContainer|PipeStorageTank|IndustrialTank)/.test(type);
/** What only passes on what it gets. A container does so when it is full. */
export const passes = (b: BuildingData) => isLine(b) || isJoint(b) || isStore(b) || /^(PipelinePump|Valve)/.test(b.type);
/**
 * If something from outside can come in, or leave, at an end of such a building that joins nothing. The free arm of a pipeline junction is only an opening if
 * isPort says so, and the free outputs of a splitter and the free inputs of a merger are not.
 */
export function isOpenEnd(b: BuildingData, e: End, isPort: (b: BuildingData, e: End) => boolean): boolean {
  if (e.pipe) return isJunction(b) ? isPort(b, e) : b.type.startsWith("Pipeline");
  return isLine(b) || (isOut(b, e) ? /Merger/ : /Splitter/).test(b.type);
}
/** What the player set for an output of a Smart Splitter or a Programmable Splitter. Without rules in the file, it is as a new one: all goes through its middle, and nothing to its sides. */
export function rulesAt({ rules = [{ output: "Output1", rule: "any" }] }: Pick<BuildingData, "rules">, name: string): Pick<OutputRule, "rule" | "item">[] {
  const own = rules.filter(({ output }) => output === name);
  return own.length ? own : [{ rule: "none" }];
}

/** The key of a recipe or an item. Plain data has only the key, and a Machine has the object. */
export const keyIn = (value: string | { readonly key: string } | undefined) => (typeof value === "object" ? value.key : value);
/** The key in RECIPES of what a machine makes, an extractor takes, or a generator burns. A water extractor and a pressurizer have no choice. */
export function recipeOf({ type, recipe, fuel, item, purity }: BuildingData): string | undefined {
  if (recipe) return keyIn(recipe);
  if (fuel) return burning(type, keyIn(fuel)!);
  if (type === "WaterPump") return extraction(type, "Desc_Water");
  if (item) return extraction(type, keyIn(item)!, purity);
  return type === "FrackingSmasher" ? PRESSURIZE : undefined;
}
/** A machine, or a generator with a known fuel. Without that, nobody can tell what a generator takes. */
export const isWorker = (b: BuildingData) => isMachine(b.type) || (isGenerator(b.type) && !!b.fuel);
/** What a machine does, or a generator with a known fuel. It is undefined without a recipe, or with one that this library does not know. */
export const recipeIn = (b: BuildingData): RecipeData | undefined => (isWorker(b) ? RECIPES[recipeOf(b) ?? ""] : undefined);

/** What each end joins. A file can say it at one of the two only. */
export function joints(buildings: BuildingData[]) {
  const joined = new Map<string, Place>();
  for (const b of buildings)
    for (const { name, to } of b.ends ?? []) {
      if (!to) continue;
      joined.set(keyOf(b.id, name), to);
      joined.set(keyOf(...to), [b.id, name]);
    }
  return joined;
}
