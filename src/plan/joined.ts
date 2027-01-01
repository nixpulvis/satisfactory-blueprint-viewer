// How the belts and the pipes of a blueprint join its machines.
import type { BuildingData, End } from "../blueprint/read.js";
import { PRESSURIZE, extraction, isGenerator, isMachine } from "./recipes.js";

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
/** What only passes on what it gets. A container does so when it is full. */
export const passes = (b: BuildingData) => isLine(b) || isJoint(b) || /^(PipelinePump|Valve|StorageContainer|PipeStorageTank|IndustrialTank)/.test(b.type);

/** The key of the recipe that is set. */
export const keyOfRecipe = ({ recipe }: Pick<BuildingData, "recipe">) => (typeof recipe === "object" ? recipe.key : recipe);
/** The recipe of a machine, or what a generator burns. A water extractor and a pressurizer have no choice. */
export const recipeOf = (b: BuildingData): string | undefined =>
  keyOfRecipe(b) ?? (b.type === "WaterPump" ? extraction("WaterPump", "Desc_Water") : b.type === "FrackingSmasher" ? PRESSURIZE : undefined);
/** A machine, or a generator with a known fuel. Without that, nobody can tell what a generator takes. */
export const isWorker = (b: BuildingData) => isMachine(b.type) || (isGenerator(b.type) && !!b.recipe);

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
