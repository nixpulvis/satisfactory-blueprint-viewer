// The properties of an object in a file of the game. What they have depends on the building, the mods and the version of the game,
// thus nothing here trusts their shape: each function checks what it finds, and gives undefined if that is something else.

export interface XYZ {
  x: number;
  y: number;
  z: number;
}

/** One field of something that can be anything. */
const field = (o: unknown, name: string): unknown => (typeof o === "object" && o !== null ? (o as Record<string, unknown>)[name] : undefined);

/** The names of the properties that an object has. */
export const namesOf = (o: unknown): string[] => Object.keys((field(o, "properties") as object | undefined) ?? {});

/** The value of a property. o is what has the property: a building, or a value with properties of its own. */
export function valueOf(o: unknown, name: string): unknown {
  const property = field(field(o, "properties"), name);
  return field(property, "value") ?? field(property, "values");
}

export function numberOf(o: unknown, name: string): number | undefined {
  const v = valueOf(o, name);
  return typeof v === "number" ? v : undefined;
}

/** The values of a property that has a list. */
export function listOf(o: unknown, name: string): unknown[] {
  const v = valueOf(o, name),
    list = Array.isArray(v) ? v : field(v, "values");
  return Array.isArray(list) ? list : [];
}

/** The path of the object that a property refers to. */
export function pathOf(o: unknown, name: string): string | undefined {
  const path = field(valueOf(o, name), "pathName");
  return typeof path === "string" && path ? path : undefined;
}

const isXYZ = (v: unknown): v is XYZ => ["x", "y", "z"].every((k) => typeof field(v, k) === "number");
/** A point. The game does not save one that is zero. */
export function pointOf(o: unknown, name: string): XYZ {
  return asPoint(valueOf(o, name));
}
/** A point from a list of points. */
export const asPoint = (v: unknown): XYZ => (isXYZ(v) ? v : { x: 0, y: 0, z: 0 });
/** An entry of a list, which can have its value in a field of its own. */
export const entry = (v: unknown): unknown => field(v, "value");
