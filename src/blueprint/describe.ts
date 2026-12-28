// What a page can tell about one building: the text of the game about it, and what this one does.
import { MAT, cssColor, modColor } from "../model/index.js";
import { BELTS, PIPES, RECIPES, isFluid, itemName, powerAt, powerOf } from "../plan/recipes.js";
import { LAYERS, kindOf, type Shape } from "./catalog.js";
import texts from "./data/descriptions.json" with { type: "json" };
import { words } from "./names.js";
import type { Blueprint, Building } from "./read.js";

/** How much of an item goes through a machine in a minute. */
export interface Rate {
  item: string;
  /** Items, or m³ of a fluid. */
  perMinute: number;
  fluid: boolean;
}

export interface About {
  name: string;
  /** The name of its layer, such as Machines. */
  group: string;
  /** What the game says about it. A building of a mod has none, and neither has one that players can't build themselves. */
  description?: string;
  /** What this one is set to, and its size: names and values for a list. */
  facts: [name: string, value: string][];
  /** What its recipe takes and makes at its clock speed. */
  recipe?: { name: string; in: Rate[]; out: Rate[] };
  /** The mod that has it, by the name of its folder. */
  mod?: string;
  /** Its color in the model as #rrggbb, if it is from a mod or if this package does not know it. */
  color?: string;
  /** Its shape in the model is a guess. */
  guess: boolean;
  /** How many the blueprint has, with this one. */
  count: number;
}

interface Text {
  text: string;
  /** The power that it always needs, and the power that a generator makes, in MW. */
  needs?: number;
  makes?: number;
  unlock?: string;
}
// The text of the game itself. tools/descriptions.mjs makes this file, and nobody writes in it.
const TEXTS: Record<string, Text> = texts;

const number = (n: number, digits = 1) => n.toLocaleString("en-US", { maximumFractionDigits: digits });
const metres = (n: number) => `${number(n)} m`;
const lengthOf = (path: Building["path"] = []) => path.slice(1).reduce((sum, p, i) => sum + Math.hypot(...p.map((v, k) => v - path[i][k])), 0);
const PAINTS: Record<string, string> = { Slot0: "FICSIT orange", Slot16: "FICSIT Foundation" };

function sizeOf(s: Shape): string | undefined {
  if (s.is === "machine" || s.is === "box" || s.is === "floor") return [s.w, s.l, s.h].map((n) => number(n)).join(" × ") + " m";
  if (s.is === "taper") return `${number(s.w)} × ${number(s.w)} × ${number(s.h)} m`;
  if (s.is === "wall") return `${number(s.w)} × ${number(s.h)} m`;
}

/** What to tell a person about one building of a blueprint. */
export function describeBuilding(b: Building, { buildings }: Pick<Blueprint, "buildings">): About {
  const kind = kindOf(b.type),
    { shape } = kind,
    facts: About["facts"] = [],
    fact = (name: string, value: string | undefined) => value && facts.push([name, value]),
    clock = b.clock ?? 1,
    made = b.recipeClass ? RECIPES[b.recipeClass] : undefined,
    // A mod can use the name of a building of the game for something else.
    known = !b.mod,
    text = known && Object.hasOwn(TEXTS, b.type) ? TEXTS[b.type] : undefined,
    about: About = {
      name: kind.name,
      group: LAYERS[kind.layer],
      facts,
      guess: !!kind.guess,
      count: buildings.filter((o) => o.type === b.type && o.mod === b.mod).length,
    };
  if (text) about.description = text.text;
  if (b.mod) about.mod = b.mod;
  if (b.mod || kind.unknown) about.color = cssColor(b.mod ? modColor(b.mod) : MAT.alien.color.getHex());

  if (b.recipe) {
    const rates = (list: [string, number][], k: number): Rate[] =>
      list.map(([item, n]) => ({ item: itemName(item), perMinute: ((n * 60) / made!.time) * clock * k, fluid: isFluid(item) }));
    about.recipe = { name: b.recipe, in: made ? rates(made.in, 1) : [], out: made ? rates(made.out, b.boost ?? 1) : [] };
  }
  if (b.recipe || Math.abs(clock - 1) > 0.0001) fact("Clock speed", `${number(clock * 100, 2)}%`);
  if (b.boost && b.boost > 1) fact("Output with Somersloops", `× ${number(b.boost, 2)}`);
  if (known) {
    if (made && made.machine === b.type) fact("Power it needs", `${number(powerOf(made, clock, b.boost))} MW${made.mw ? " on average" : ""}`);
    else if (text?.needs) fact("Power it needs", `${number(powerAt(text.needs, clock))} MW`);
    if (text?.makes) fact("Power it makes", `${number(text.makes * clock)} MW`);
    if (shape.is === "belt" || shape.is === "lift") fact("Speed", BELTS[shape.mark - 1] ? `up to ${number(BELTS[shape.mark - 1])} items/min` : undefined);
    if (shape.is === "pipe") fact("Flow", `up to ${PIPES[/MK2/i.test(b.type) ? 1 : 0]} m³/min`);
  }
  if (shape.is === "lift") fact("Height", b.top && metres(Math.abs(b.top[1])));
  else if (shape.is === "wire") fact("Length", b.line && metres(Math.hypot(...b.line[0].map((v, k) => v - b.line![1][k]))));
  else if (b.path) fact("Length", metres(lengthOf(b.path)));
  else if (shape.is === "beam") fact("Length", b.length ? metres(b.length) : undefined);
  if (b.wire) {
    const ends = b.wire.map((id) => buildings.find((o) => o.id === id)).map((o) => o && kindOf(o.type).name);
    if (ends[0] && ends[1]) fact("Joins", ends.join(" and "));
  }
  if (!kind.guess && !b.mod) fact(shape.is === "wall" ? "Size (width × height)" : "Size (width × depth × height)", sizeOf(shape));
  if (text) fact("Unlocked by", text.unlock);
  if (b.paint) fact("Paint", PAINTS[b.paint] ?? words(b.paint));
  if (about.color) {
    facts.push(...(b.settings ?? []));
    fact("Class in the game's files", b.type);
    fact("Place from the middle", b.position.map((n) => number(n)).join(", ") + " m");
  }
  return about;
}
