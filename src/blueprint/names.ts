import names from "./data/names.json" with { type: "json" };

const NAMES: Record<string, string> = names;
/** The name of an item or a recipe from its class. For a class that is not in the list, it makes one: Desc_IronPlate is Iron Plate. */
export const nameOf = (c: string) => NAMES[c] ?? words(c.replace(/^(Desc|Recipe|BP|Build)_/, ""));
export const words = (c: string) =>
  c
    .replace(/_\d\d$/, "")
    .replace(/Mk\.?(\d)/gi, " Mk.$1")
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
