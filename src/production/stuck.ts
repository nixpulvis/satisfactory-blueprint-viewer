// The items that block belts and pipes: a belt stands still if what is on it has no place to go.
import type { BuildingData, End } from "../factory/building-data.js";
import { RECIPES, isFluid, isGenerator, sinkPoints } from "../items/recipes.js";
import { isOpenEnd, isOut, isOutAt, isSink, isStore, isWorker, keyOf, passes, recipeOf, type Place } from "./joined.js";

/** The items that are stuck on each belt, lift, pipe, splitter and so on, by the id of that. */
export type Stuck = Map<string, Set<string>>;
type Joined = ReadonlyMap<string, Place>;

const recipeIn = (b: BuildingData) => (isWorker(b) ? RECIPES[recipeOf(b) ?? ""] : undefined);

/** If a splitter lets an item out at an end. Only a Smart Splitter and a Programmable Splitter have rules. */
function letsOut({ rules }: BuildingData, e: End, item: string): boolean {
  if (!rules?.length) return true;
  return rules.some((r) => {
    if (r.output !== e.name) return false;
    if (r.rule === "undefined") return !rules.some((o) => o.item === item);
    return r.item ? r.item === item : r.rule !== "none";
  });
}
/** The ends where an item goes on from a building. A fluid can go both ways. */
const waysOn = (b: BuildingData, item: string) => (b.ends ?? []).filter((e) => e.pipe === isFluid(item) && (e.pipe || (isOut(b, e) && letsOut(b, e, item))));

/**
 * Where items are stuck. An item is stuck at each place from which it can reach nothing that takes it. idle has the machines that make nothing from the start, and
 * stopped those that take nothing more, because they stand still.
 */
export function stuckItems(
  buildings: BuildingData[],
  joined: Joined,
  isPort: (b: BuildingData, e: End) => boolean,
  { idle, stopped }: { idle: ReadonlySet<string>; stopped: { has(id: string): boolean } },
): Stuck {
  const byId = new Map(buildings.map((b) => [b.id, b])),
    makers = new Map<string, BuildingData[]>(),
    stuck: Stuck = new Map(),
    nextAt = (b: BuildingData, e: End): [next?: BuildingData, end?: string] => {
      const to = joined.get(keyOf(b.id, e.name));
      return to ? [byId.get(to[0]), to[1]] : [];
    };
  for (const b of buildings) if (!idle.has(b.id)) for (const [item] of recipeIn(b)?.out ?? []) makers.set(item, [...(makers.get(item) ?? []), b]);

  for (const [item, from] of makers) {
    const starts = from.flatMap((b) =>
        (b.ends ?? []).flatMap((e) => {
          const [next] = e.pipe === isFluid(item) && isOut(b, e) ? nextAt(b, e) : [];
          return next && passes(next) ? [next] : [];
        }),
      ),
      reached = new Set(starts),
      before = new Map<BuildingData, BuildingData[]>(),
      /** From here, the item can go on to something that takes it. */
      good = new Set<BuildingData>();
    for (const b of reached) {
      // A player empties a container that no belt leaves. Nobody knows the level of a tank.
      if (isStore(b) && (isFluid(item) || !(b.ends ?? []).some((e) => isOut(b, e) && nextAt(b, e)[0]))) good.add(b);
      for (const e of waysOn(b, item)) {
        const [next, end] = nextAt(b, e);
        if (!next) {
          if (isOpenEnd(b, e, isPort)) good.add(b);
        } else if (passes(next)) {
          reached.add(next);
          before.set(next, [...(before.get(next) ?? []), b]);
        } else if (isSink(next) ? sinkPoints(item) > 0 : takes(next, end!, item, stopped)) good.add(b);
      }
    }
    for (const b of good) for (const other of before.get(b) ?? []) good.add(other);
    for (const b of reached) if (!good.has(b)) stuck.set(b.id, (stuck.get(b.id) ?? new Set()).add(item));
  }
  return stuck;
}
/** If a building that is not a belt takes an item at an end. One without a known recipe or fuel could take everything. */
function takes(b: BuildingData, end: string, item: string, stopped: { has(id: string): boolean }): boolean {
  const recipe = recipeIn(b);
  if (!recipe) return isWorker(b) || isGenerator(b.type) || !isOutAt(b, end);
  return !isOutAt(b, end) && !stopped.has(b.id) && recipe.in.some(([i]) => i === item);
}

/** The machines that a stuck item comes to, although their recipe does not use it. The key is the item. */
export function machinesBehind(buildings: BuildingData[], joined: Joined, stuck: Stuck): Map<string, Set<string>> {
  const byId = new Map(buildings.map((b) => [b.id, b])),
    wrong = new Map<string, Set<string>>();
  for (const [id, items] of stuck) {
    const b = byId.get(id)!;
    for (const item of items)
      for (const e of waysOn(b, item)) {
        const [to, end] = joined.get(keyOf(id, e.name)) ?? [],
          next = byId.get(to ?? ""),
          recipe = next && recipeIn(next);
        if (recipe && !isOutAt(next, end!) && !recipe.in.some(([i]) => i === item)) wrong.set(item, (wrong.get(item) ?? new Set()).add(next.id));
      }
  }
  return wrong;
}
