import { isWorker, recipeOf } from "../plan/joined.js";
import { RECIPES, isFluid } from "../plan/recipes.js";
import type { Building, End } from "./read.js";

const isConveyor = (b: Building) => b.type.startsWith("Conveyor"),
  isLine = (e: End) => e.name.startsWith("ConveyorAny"),
  isOut = (e: End) => (isLine(e) ? e.name.endsWith("1") : /out/i.test(e.name));

/**
 * The ids of the belts, the lifts, the splitters and the mergers that never carry an item, because of the recipes of the machines.
 * An example is the belt after a refinery that makes only a fluid. If the blueprint does not tell, such as for a machine without a
 * recipe, the belt is not in the list.
 */
export function idleBelts(buildings: Building[]): Set<string> {
  const byId = new Map(buildings.map((b) => [b.id, b])),
    conveyors = buildings.filter((b) => isConveyor(b) && b.ends?.length),
    joined = (b: Building, out?: boolean) =>
      b.ends!.flatMap((e) => {
        const other = e.to && byId.get(e.to[0]);
        return other && !e.pipe && (out === undefined || isOut(e) === out) ? [other] : [];
      }),
    /** If a building at the end of a belt can give items (out), or take them. */
    trades = (b: Building, out: boolean) => {
      const recipe = isWorker(b) ? RECIPES[recipeOf(b) ?? ""] : undefined;
      return !recipe || recipe[out ? "out" : "in"].some(([item]) => !isFluid(item));
    },
    /** All conveyors that can be reached from the first ones. out is the direction, and without it both are good. */
    reach = (first: Building[], out?: boolean) => {
      const seen = new Set(first);
      for (const b of seen) for (const other of joined(b, out)) if (isConveyor(other) && other.ends?.length) seen.add(other);
      return seen;
    },
    /** The conveyors at a place where items can come in (out is false), or go out. */
    open = (out: boolean) =>
      conveyors.filter((b) => {
        const others = joined(b, out);
        if (others.some((o) => !isConveyor(o) && trades(o, !out))) return true;
        // The free end of a belt, or a splitter or a merger where a line starts or stops.
        return !others.length;
      }),
    given = reach(open(false), true),
    taken = reach(open(true), false),
    idle = new Set(conveyors.filter((b) => !given.has(b) || !taken.has(b)));
  // A line with free ends at both sides looks good until here. But if no machine along it gives or takes an item, it has none.
  const done = new Set<Building>();
  for (const b of conveyors) {
    if (done.has(b)) continue;
    const line = [...reach([b])],
      ends = line.flatMap((c) => [true, false].flatMap((out) => joined(c, out).flatMap((o) => (isConveyor(o) ? [] : [trades(o, !out)]))));
    for (const c of line) {
      done.add(c);
      if (ends.length && !ends.includes(true)) idle.add(c);
    }
  }
  return new Set([...idle].map((b) => b.id));
}
