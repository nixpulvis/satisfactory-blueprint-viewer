// The places where belts and pipes join each type of building, from data/saved.json.
import type { Vec3 } from "../model/index.js";
import data from "./data/saved.json" with { type: "json" };

/** A place where a belt or a pipe joins a building, as the building sees it. */
export interface Connector {
  name: string;
  pipe: boolean;
  at: Vec3;
  /** The direction out of the building. */
  way: Vec3;
}

interface Saved {
  parts?: Record<string, { class: string }>;
  ends?: Record<string, [at: Vec3, way: Vec3]>;
}
const { buildings } = data as unknown as { buildings: Record<string, Saved> };

/** The places where belts and pipes join a type of building, measured in blueprints that the game saved. */
export function connectorsOf(type: string): Connector[] {
  const { ends = {}, parts = {} } = buildings[type] ?? {};
  return Object.entries(ends).map(([name, [at, way]]) => ({ name, pipe: !!parts[name]?.class.includes("FGPipe"), at, way }));
}
