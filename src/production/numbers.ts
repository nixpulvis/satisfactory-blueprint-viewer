// All that a page can tell about how a factory works, and the same after a person changes the speed or the recipe of its machines.
import { markOf } from "../factory/marks.js";
import type { FactoryData } from "../factory/building-data.js";
import { Item } from "../items/item.js";
import { pieceOf } from "./openings.js";
import { itemsOf, traceOf, type Branch } from "./lanes.js";
import { mostPower, piecePower, type Piece } from "./piece.js";
import type { Recipe } from "../items/recipe.js";
import { BELTS, MOST_CLOCK, PIPES, perMinute, type Purity } from "../items/recipes.js";

/** The flow through a belt, a lift or a pipe. */
export interface Flow {
  /** Items or m³ in a minute. In a pipe, a number below 0 goes against its path. */
  perMinute: number;
  /** The items, if the machines tell. More than one can be on a belt. */
  items: Item[];
  /** The most that it can carry. */
  most: number;
}

export interface Numbers {
  /** What goes in and out, and the machines. */
  piece: Piece;
  /** By the id of the belt, the lift or the pipe. A line is not in the list if the machines do not tell what it carries. */
  flows: Map<string, Flow>;
  /** What comes in and goes out at each place of a splitter, a merger, a junction, a container or a sink, by its id. */
  branches: Map<string, Branch[]>;
  /** In MW: what it needs on average, the most that it needs at once, and what its generators make. */
  power: { consumption: number; maxConsumption: number; production: number };
  /** What a person should know: the notes of the piece, and the belts and the pipes that are too slow. */
  notes: string[];
}

/** What each line carries, by its id, from its items (itemsOf) and its rate (flowsOf). */
export function flowsFrom({ buildings }: FactoryData, items: Map<string, string[]>, rates: Map<string, number>): Map<string, Flow> {
  const byId = new Map(buildings.map((b) => [b.id, b]));
  return new Map(
    [...rates].map(([id, perMinute]) => {
      const b = byId.get(id)!;
      return [id, { perMinute, items: (items.get(id) ?? []).map(Item.of), most: (b.type.startsWith("Pipeline") ? PIPES : BELTS)[markOf(b) - 1] ?? Infinity }];
    }),
  );
}

/** All that a page can show about one factory: what goes in and out, what each line carries, the power, and what is wrong. */
export function numbersOf(factory: FactoryData, piece = pieceOf(factory)): Numbers {
  const itemAt = new Map(piece.ports.map((p) => [p.id, p.items[0]?.key])),
    items = itemsOf(factory, (p) => itemAt.get(p.id), piece),
    trace = traceOf(factory, (p) => itemAt.get(p.id), piece),
    byId = new Map(factory.buildings.map((b) => [b.id, b])),
    flows = flowsFrom(factory, items, trace.flows),
    /** For each speed, how many lines are too slow, and the most that one of them must carry. */
    slow = new Map<string, { count: number; rate: number }>();
  for (const [id, { perMinute: flow, most }] of flows) {
    const b = byId.get(id)!,
      pipe = b.type.startsWith("Pipeline"),
      mark = markOf(b),
      rate = Math.abs(flow);
    if (rate <= most * (1 + 1e-4)) continue;
    const key = `Mk.${mark} ${pipe ? "pipe" : b.type.startsWith("ConveyorLift") ? "lift" : "belt"}`,
      s = slow.get(key) ?? { count: 0, rate: 0 };
    slow.set(key, { count: s.count + 1, rate: Math.max(s.rate, rate) });
  }
  return {
    piece,
    flows,
    branches: trace.branches,
    power: { consumption: piecePower(piece), maxConsumption: mostPower(piece), production: piece.production },
    notes: [
      ...[...slow].map(([key, { count, rate }]) => {
        const text = perMinute(rate, key.endsWith("pipe"));
        return count === 1 ? `1 ${key} is too slow for the ${text} that it must carry.` : `${count} ${key}s are too slow. They must carry up to ${text}.`;
      }),
      ...piece.notes,
    ],
  };
}

/** How much faster than now the whole factory can run, if all its machines get a higher clock speed: until one of them is at 250%, or until the fastest belt or pipe is full. */
export function mostSpeed(factory: FactoryData, { piece, flows }: Pick<Numbers, "piece" | "flows"> = numbersOf(factory)): number {
  const byId = new Map(factory.buildings.map((b) => [b.id, b])),
    lines = [...flows].map(([id, f]) => (byId.get(id)!.type.startsWith("Pipeline") ? PIPES : BELTS).at(-1)! / Math.abs(f.perMinute));
  return Math.max(1, Math.min(MOST_CLOCK / Math.max(1, ...piece.machines.map((g) => g.clock)), ...lines));
}

/** The settings of a machine, a generator or an extractor. If you leave out a setting, the value from the file stays. */
export interface Setting {
  /** One of the `recipes` of the machine. */
  recipe?: Recipe;
  /** What a generator burns, one of its `fuels`. */
  fuel?: Item;
  /** What an extractor takes from its node, one of its `items`. */
  item?: Item;
  /** The purity of the node of an extractor. */
  purity?: Purity;
  /** The clock speed: 1 is 100%. The game has 1% to 250%. */
  clock?: number;
  /** The number of Somersloops. */
  somersloops?: number;
}
