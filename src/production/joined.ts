// How the belts and the pipes of a factory join its machines.
import type { BuildingData, End } from "../factory/building-data.js";
import { PRESSURIZE, burning, extraction, isGenerator, isMachine } from "../items/recipes.js";

export type Place = [id: string, end: string];
export const keyOf = (id: string, name: string) => id + "\n" + name;

// The one opening of a machine that takes something from the ground has a general name.
const PUMPS = /^(WaterPump|OilPump|Miner|Fracking)/;
/** If items or fluids come out of a building at an end with this name. */
export const isOutAt = (b: BuildingData, name: string) => (/^ConveyorAny/.test(name) ? name.endsWith("1") : /out/i.test(name) || PUMPS.test(b.type));
export const isOut = (b: BuildingData, e: End) => isOutAt(b, e.name);
export const isSink = (b: BuildingData) => b.type === "ResourceSink";

/** A belt, a lift or a pipe. */
export const isLine = ({ type }: BuildingData) => /^(ConveyorBelt|ConveyorLift|Pipeline(MK2)?(_NoIndicator)?$)/.test(type);
export const isJoint = ({ type }: BuildingData) => /^(ConveyorAttachment|PipelineJunction)/.test(type);
export const isStore = ({ type }: BuildingData) => /^(StorageContainer|PipeStorageTank|IndustrialTank)/.test(type);
/** What only passes on what it gets. A container does so when it is full. */
export const passes = (b: BuildingData) => isLine(b) || isJoint(b) || isStore(b) || /^(PipelinePump|Valve)/.test(b.type);
/**
 * If something from outside can come in, or leave, at an end of such a building that joins nothing. The free arm of a pipeline junction is only an opening if
 * isPort says so, and the free outputs of a splitter and the free inputs of a merger are not.
 */
export function isOpenEnd(b: BuildingData, e: End, isPort: (b: BuildingData, e: End) => boolean): boolean {
  if (e.pipe) return /^PipelineJunction/.test(b.type) ? isPort(b, e) : /^Pipeline/.test(b.type);
  return /^ConveyorBelt|^ConveyorLift/.test(b.type) || (isOut(b, e) ? /Merger/ : /Splitter/).test(b.type);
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
