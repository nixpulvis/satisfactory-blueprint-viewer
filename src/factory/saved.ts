// What the game has for each type of building: its class, its recipe, its cost, and where belts and pipes join it. tools/saved.mjs measures that in files of the game.
import type { Vec3 } from "../model/index.js";
import data from "./data/saved.json" with { type: "json" };

/** A value in the short form of data/saved.json. In a reference, $ is the building itself. */
export type Short = { ref: string } | { refs: string[] } | { float: number } | { int: number } | { enums: string[] };
/** An object that the game saves for a part of a building, such as an end of a belt or an inventory. */
export interface Part {
  class: string;
  flags: number;
  slots?: number[];
  feet?: number;
  power?: number;
}
export interface Saved {
  path: string;
  recipe: string;
  cost?: [item: string, count: number][];
  special?: "ConveyorSpecialProperties" | "PowerLineSpecialProperties";
  props?: Record<string, Short>;
  parts?: Record<string, Part>;
  ends?: Record<string, [at: Vec3, way: Vec3]>;
}
export const { recipes, items, buildings } = data as unknown as { recipes: Record<string, string>; items: Record<string, string>; buildings: Record<string, Saved> };

/** If the game has an item with this class, such as Desc_IronPlate. */
export const isItem = (item: string) => item in items;

/**
 * The paint that the game gives a new building. A save shows it: concrete has its own, and so do the floors, ramps and roofs of FICSIT, and
 * what belongs to pipes. All else has the usual orange, also the barriers.
 */
export function usualPaint(type: string): string {
  if (/Barrier/.test(type)) return "Slot0";
  if (/Concrete|Asphalt|Polished/.test(type)) return "Concrete";
  if (/^(Pipeline|PipeHyperSupport|HyperPoleStackable|Valve|FoundationPassthrough_Pipe)/.test(type)) return "Slot17";
  if (/^(Foundation(?!Passthrough)|Flat_Frame|Ramp|InvertedRamp|QuarterPipe|Stair_Ficsit|Roof_Window)/.test(type)) return "Slot16";
  return "Slot0";
}
