// What is wrong in a factory, as data and as text.
import type { Limit } from "./balance.js";
import { itemName } from "../items/recipes.js";

/**
 * - `no recipe`: a machine has no recipe, so the numbers leave it out.
 * - `unknown recipe`: this package does not know the recipe.
 * - `no fuel`: a generator has no fuel, so the numbers have only its power.
 * - `wrong item`: an item comes to a machine whose recipe does not use it, and blocks the belt.
 * - `no input`: a machine stops, because nothing brings an item that it needs.
 * - `no output`: a machine stops, because its product has no place to go.
 * - `too little`: a machine waits at times, because it gets too little of an item.
 * - `too much`: a machine stops at times, because it makes more than the factory can use.
 * - `too slow`: a belt, a lift or a pipe is too slow for what it must carry.
 * - `not connected`: the factory makes an item and also needs it, but no belt or pipe brings it there.
 */
export type ProblemKind = "no recipe" | "unknown recipe" | "no fuel" | "wrong item" | "no input" | "no output" | "too little" | "too much" | "too slow" | "not connected";

/** A problem with the ids of the buildings and the keys of the items. */
export interface Found {
  kind: ProblemKind;
  text: string;
  buildings: string[];
  items: string[];
}

/** What the recipes and the connections of the machines tell. around has the machines that need an item that the factory makes somewhere else, by the item. */
export function problemsIn({
  idle,
  unknown,
  generators,
  limits,
  wrong,
  around,
}: {
  idle: string[];
  unknown: string[];
  generators: string[];
  limits: ReadonlyMap<string, Limit>;
  wrong: ReadonlyMap<string, ReadonlySet<string>>;
  around: ReadonlyMap<string, string[]>;
}): Found[] {
  const problems: Found[] = [],
    say = (kind: ProblemKind, ids: Iterable<string>, one: string, more: string, items: string[] = []) => {
      const buildings = [...ids],
        n = buildings.length;
      if (n) problems.push({ kind, text: n === 1 ? "1 " + one : `${n} ${more}`, buildings, items });
    };
  say("no recipe", idle, "machine has no recipe.", "machines have no recipe.");
  say("unknown recipe", unknown, "machine has a recipe that this page does not know.", "machines have a recipe that this page does not know.");
  const noFuel = "no fuel in the numbers, because the file does not say which.";
  say("no fuel", generators, `generator has ${noFuel}`, `generators have ${noFuel}`);
  for (const [item, ids] of wrong) {
    const text = `${itemName(item)}, which the recipe does not use. It blocks the belt or the pipe.`;
    say("wrong item", ids, `machine gets ${text}`, `machines get ${text}`, [item]);
  }
  for (const stops of [true, false])
    for (const waits of [true, false]) {
      const list = [...limits].filter(([, l]) => l.waits === waits && !l.efficiency === stops);
      for (const item of new Set(list.map(([, l]) => l.item))) {
        const ids = list.filter(([, l]) => l.item === item).map(([id]) => id),
          name = itemName(item);
        if (stops && waits) say("no input", ids, `machine gets no ${name}, so it stops.`, `machines get no ${name}, so they stop.`, [item]);
        else if (stops) say("no output", ids, `machine has no place for its ${name}, so it stops.`, `machines have no place for their ${name}, so they stop.`, [item]);
        else if (waits) say("too little", ids, `machine gets too little ${name}, so it waits at times.`, `machines get too little ${name}, so they wait at times.`, [item]);
        else
          say(
            "too much",
            ids,
            `machine makes more ${name} than the factory can use, so it stops at times.`,
            `machines make more ${name} than the factory can use, so they stop at times.`,
            [item],
          );
      }
    }
  const items = [...around.keys()],
    names = items.map(itemName),
    last = names.pop();
  if (last)
    problems.push({
      kind: "not connected",
      text: names.length
        ? `It makes ${names.join(", ")} and ${last}, and also needs them. The numbers are right if you bring those back to its inputs.`
        : `It makes ${last} and also needs it. The numbers are right if you bring that back to its input.`,
      buildings: [...new Set([...around.values()].flat())],
      items,
    });
  return problems;
}
