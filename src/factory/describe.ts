// What a page can tell about one building: the text of the game about it, and what this one does.
import { MATERIALS, cssColor, modColor } from "../model/index.js";
import type { Numbers } from "../production/numbers.js";
import { Item } from "../items/item.js";
import { keyIn, recipeOf } from "../production/joined.js";
import { BELTS, PIPES, RECIPES, generatorPower, isGenerator, itemName, markFor, perMinute, powerAt, powerOf, shardsFor, somersloopSlots } from "../items/recipes.js";
import { itemRates } from "../items/recipe.js";
import { LAYERS, kindOf, type Shape } from "./catalog.js";
import { nameOf, words } from "./names.js";
import type { FactoryData, BuildingData } from "./building-data.js";
import { textOf } from "./texts.js";

/** The amount of an item that a machine takes or makes in a minute. */
export interface Rate {
  item: Item;
  /** Items, or m³ of a fluid. */
  perMinute: number;
  /** The rate at the full speed of the machine, if it waits or stops at times. */
  full?: number;
}

export interface About {
  name: string;
  /** The name of its layer, such as Machines. */
  group: string;
  /** What the game says about it. A building of a mod has none, and neither has one that players can't build themselves. */
  description?: string;
  /** What this one is set to, and its size: names and values for a list. */
  facts: [name: string, value: string][];
  /** What it does now: what a belt carries, the power, and why a machine waits. */
  numbers: [name: string, value: string][];
  /** What comes in and goes out at each place of a splitter, a merger, a junction, a container or a sink. */
  branches: {
    out: boolean;
    side?: "left" | "center" | "right";
    /** The items or the fluid. It can be empty. */
    items: string;
    /** The rate as text, if it is known. */
    rate?: string;
    /** The building where its belts or pipes come from or lead to. Without it, they leave the factory. */
    to?: { id: string; name: string };
  }[];
  /** What its recipe takes and makes at its clock speed. If the machine waits at times, it is less than this. */
  recipe?: { name: string; in: Rate[]; out: Rate[] };
  /** The mod that has it, by the name of its folder. */
  mod?: string;
  /** Its color in the model as #rrggbb, if it is from a mod or if this package does not know it. */
  color?: string;
  /** Its shape in the model is a guess. */
  guess: boolean;
  /** How many the factory has, with this one. */
  count: number;
}

const number = (n: number, digits = 1) => n.toLocaleString("en-US", { maximumFractionDigits: digits });
const metres = (n: number) => `${number(n)} m`;
const lengthOf = (path: BuildingData["path"] = []) => path.slice(1).reduce((sum, p, i) => sum + Math.hypot(...p.map((v, k) => v - path[i][k])), 0);
/** The belt or the pipe that is fast enough. */
const marks = (rate: number, fluid: boolean) => (markFor(rate, fluid) ? `it needs Mk.${markFor(rate, fluid)}` : `no ${fluid ? "pipe" : "belt"} carries that much`);
/** The names of the game for what a Smart Splitter lets through. */
const RULE_NAMES: Record<string, string> = { any: "Any", none: "None", undefined: "Any Undefined", overflow: "Overflow" };
const PAINTS: Record<string, string> = { Slot0: "FICSIT orange", Slot16: "FICSIT Foundation" };

function sizeOf(s: Shape): string | undefined {
  if (s.is === "machine" || s.is === "box" || s.is === "floor") return [s.w, s.l, s.h].map((n) => number(n)).join(" × ") + " m";
  if (s.is === "taper") return `${number(s.w)} × ${number(s.w)} × ${number(s.h)} m`;
  if (s.is === "wall") return `${number(s.w)} × ${number(s.h)} m`;
}

/** What to tell a person about one building of a factory. With the numbers of the factory, it also tells what goes through a belt, and if a machine waits. */
export function describeBuilding(
  b: BuildingData,
  { buildings }: Pick<FactoryData, "buildings">,
  numbers?: Pick<Numbers, "piece" | "flows"> & Partial<Pick<Numbers, "branches">>,
): About {
  const kind = kindOf(b.type),
    { shape } = kind,
    facts: About["facts"] = [],
    now: About["numbers"] = [],
    fact = (name: string, value: string | undefined, list = facts) => value && list.push([name, value]),
    does = (name: string, value: string | undefined) => fact(name, value, now),
    clock = b.clock ?? 1,
    made = RECIPES[recipeOf(b) ?? ""],
    recipe = made?.name ?? (b.recipe && nameOf(keyIn(b.recipe)!)),
    limit = numbers?.piece.limits.get(b.id),
    flow = numbers?.flows.get(b.id),
    // A mod can use the name of a building of the game for something else.
    known = !b.mod,
    text = textOf(b),
    about: About = {
      name: kind.name,
      group: LAYERS[kind.layer],
      facts,
      numbers: now,
      branches: [],
      guess: !!kind.guess,
      count: buildings.filter((o) => o.type === b.type && o.mod === b.mod).length,
    };
  if (text) about.description = text.text;
  if (b.mod) about.mod = b.mod;
  if (b.mod || kind.unknown) about.color = cssColor(b.mod ? modColor(b.mod) : MATERIALS.alien.color.getHex());

  if (recipe) {
    const rates = made && itemRates(made, clock, b.boost),
      list = (rates: [Item, number][] = []) => rates.map(([item, rate]): Rate => ({ item, perMinute: rate * (limit?.efficiency ?? 1), ...(limit && { full: rate }) }));
    about.recipe = { name: recipe, in: list(rates?.in), out: list(rates?.out) };
  }
  if (recipe || Math.abs(clock - 1) > 0.0001) fact("Clock speed", `${number(clock * 100, 2)}%`);
  if (limit) {
    does("Efficiency", `${number(limit.efficiency * 100)}%`);
    does(limit.waits ? "Waits for" : "Has no place for more", itemName(limit.item));
  }
  if (known && shardsFor(clock)) fact("Power Shards", String(shardsFor(clock)));
  if (b.boost && b.boost > 1) {
    fact("Somersloops", somersloopSlots(b.type) ? `${number((b.boost - 1) * somersloopSlots(b.type))} of ${somersloopSlots(b.type)}` : undefined);
    fact("Output with Somersloops", `× ${number(b.boost, 2)}`);
  }
  if (flow) {
    const fluid = shape.is === "pipe",
      rate = perMinute(Math.abs(flow.perMinute), fluid);
    does("Carries", flow.perMinute ? [rate, flow.items.map((i) => i.name).join(" and ")].filter(Boolean).join(" ") : "Nothing");
    if (Math.abs(flow.perMinute) > flow.most * (1 + 1e-4)) does("Too slow", marks(Math.abs(flow.perMinute), fluid));
  }
  const branches = numbers?.branches?.get(b.id) ?? [];
  about.branches = branches.map(({ out, side, items, pipe, perMinute: rate, to }) => {
    const other = buildings.find((o) => o.id === to);
    return {
      ...{ out, items: items.map((i) => i.name).join(" and ") },
      ...(side && { side }),
      ...(rate !== undefined && { rate: perMinute(rate, pipe) }),
      ...(other && { to: { id: other.id, name: kindOf(other.type).name } }),
    };
  });
  if (/Storage|Tank/.test(b.type) && branches.length && branches.every((o) => o.perMinute !== undefined)) {
    const more = branches.reduce((sum, { out, perMinute }) => sum + (out ? -perMinute! : perMinute!), 0);
    if (Math.abs(more) > 0.01) does(more > 0 ? "Fills up by" : "Empties by", perMinute(Math.abs(more), branches[0].pipe));
  }
  for (const [end, side] of [
    ["Output3", "left"],
    ["Output1", "center"],
    ["Output2", "right"],
  ]) {
    const rules = (b.rules ?? []).filter((r) => r.output === end).map((r) => (r.item ? itemName(r.item) : RULE_NAMES[r.rule]));
    if (rules.length) fact(`Lets through, ${side}`, rules.join(", "));
  }
  if (known) {
    if (made && made.machine === b.type && !isGenerator(b.type))
      does("Power Consumption", `${number(powerOf(made, clock, b.boost) * (limit?.efficiency ?? 1))} MW${made.mw || limit ? " on average" : ""}`);
    else if (text?.needs) does("Power Consumption", `${number(powerAt(text.needs, clock))} MW`);
    if (isGenerator(b.type)) does("Power Production", `${number(generatorPower(b.type, clock) * (limit?.efficiency ?? 1))} MW${limit ? " on average" : ""}`);
    if (shape.is === "belt" || shape.is === "lift") fact("Speed", BELTS[shape.mark - 1] ? `up to ${number(BELTS[shape.mark - 1])} items/min` : undefined);
    if (shape.is === "pipe") fact("Capacity", `up to ${PIPES[shape.mark - 1]} m³/min`);
  }
  if (shape.is === "lift") fact("Height", b.top && metres(Math.abs(b.top[1])));
  else if (shape.is === "wire") fact("Length", b.line && metres(Math.hypot(...b.line[0].map((v, k) => v - b.line![1][k]))));
  else if (b.path) fact("Length", metres(lengthOf(b.path)));
  else if (shape.is === "beam") fact("Length", b.length ? metres(b.length) : undefined);
  else if (shape.is === "ladder" || shape.is === "elevator") fact("Height", b.length ? metres(b.length) : undefined);
  if (b.stops?.length) fact("Floor stops", b.stops.map((s) => s.name || "without a name").join(", "));
  if (b.wire) {
    const ends = b.wire.map((id) => buildings.find((o) => o.id === id)).map((o) => o && kindOf(o.type).name);
    if (ends[0] && ends[1]) fact("Joins", ends.join(" and "));
  }
  if (!kind.guess && !b.mod) fact(shape.is === "wall" ? "Size (width × height)" : "Size (width × length × height)", sizeOf(shape));
  if (text) fact("Unlocked by", text.unlock);
  if (b.paint) fact("Paint", PAINTS[b.paint] ?? words(b.paint));
  if (about.color) {
    facts.push(...(b.settings ?? []));
    fact("Class in the game's files", b.type);
    fact("Place from the middle", b.position.map((n) => number(n)).join(", ") + " m");
  }
  return about;
}
