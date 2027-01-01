import type { BuildingData } from "./building-data.js";
import texts from "./data/descriptions.json" with { type: "json" };

interface Text {
  text: string;
  /** The power that it always needs, and the power that a generator makes, in MW. */
  needs?: number;
  makes?: number;
  unlock?: string;
}
// The text of the game itself. tools/descriptions.mjs makes this file, and nobody writes in it.
const TEXTS: Record<string, Text> = texts;

/** What the game says about a building. A mod can use the name of a building of the game for something else. */
export const textOf = (b: Pick<BuildingData, "type" | "mod">): Text | undefined => (!b.mod && Object.hasOwn(TEXTS, b.type) ? TEXTS[b.type] : undefined);
