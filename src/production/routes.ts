// Which machine brings items to which. It follows the same ends as the flows, thus it agrees with what moves on the belts of the model.
import type { FactoryData, BuildingData } from "../factory/building-data.js";
import { pieceOf } from "./openings.js";
import { isOut, isSink, isWorker, joints, keyOf, passes, recipeOf } from "./joined.js";
import type { Piece } from "./piece.js";
import { Item } from "../items/item.js";
import { RECIPES, isFluid, sinkPoints } from "../items/recipes.js";

/** The route of an item from one machine to another. Belts, splitters, junctions and containers only pass items on, so a route does not list them. */
export interface Route {
  /** The id of the machine that makes it. Without one, it comes from outside the factory. */
  from?: string;
  /** The id of the machine or the AWESOME Sink that takes it. Without one, it leaves the factory. */
  to?: string;
  item: Item;
}

/** The rules of Smart Splitters do not count, thus a route can be one that they stop. */
export function routesOf(factory: FactoryData, { ports, net }: Pick<Piece, "ports" | "net"> = pieceOf(factory)): Route[] {
  const byId = new Map(factory.buildings.map((b) => [b.id, b])),
    joined = joints(factory.buildings),
    leaving = new Set(ports.filter((p) => p.out).map((p) => keyOf(...p.end))),
    routes = new Map<string, Route>(),
    recipe = (b: BuildingData) => (isWorker(b) ? RECIPES[recipeOf(b) ?? ""] : undefined),
    takes = (b: BuildingData, item: string) => (isSink(b) ? sinkPoints(item) > 0 : !!recipe(b)?.in.some(([i]) => i === item));

  /** All that gets what comes in at an end. Undefined is the outside. */
  function reached(id: string, end: string): Set<BuildingData | undefined> {
    const found = new Set<BuildingData | undefined>(),
      seen = new Set<string>(),
      follow = (id: string, end: string) => {
        const b = byId.get(id);
        if (!b || seen.has(keyOf(id, end))) return;
        seen.add(keyOf(id, end));
        if (!passes(b)) return void found.add(b);
        for (const e of b.ends ?? []) {
          const k = keyOf(id, e.name),
            to = joined.get(k);
          // Fluids go both ways through a pipe.
          if (e.name === end || !(e.pipe || isOut(b, e))) continue;
          if (to) follow(...to);
          else if (leaving.has(k)) found.add(undefined);
        }
      };
    follow(id, end);
    return found;
  }
  function add(from: BuildingData | undefined, item: string, to: Iterable<BuildingData | undefined>) {
    for (const b of to) {
      if (b === from || !(b ? takes(b, item) : net[item] > 0)) continue;
      routes.set([from?.id, b?.id, item].join("\n"), { ...(from && { from: from.id }), ...(b && { to: b.id }), item: Item.of(item) });
    }
  }

  for (const p of ports) {
    if (p.out) continue;
    const to = reached(...p.end);
    for (const [item, v] of Object.entries(net)) if (v < 0 && isFluid(item) === p.pipe && (!p.items.length || p.items.includes(Item.of(item)))) add(undefined, item, to);
  }
  for (const b of byId.values())
    for (const e of b.ends ?? []) {
      const made = recipe(b)?.out.filter(([item]) => isFluid(item) === e.pipe);
      if (!made?.length || !isOut(b, e)) continue;
      const k = keyOf(b.id, e.name),
        next = joined.get(k),
        to = next ? reached(...next) : leaving.has(k) ? [undefined] : [];
      for (const [item] of made) add(b, item, to);
    }
  return [...routes.values()];
}
