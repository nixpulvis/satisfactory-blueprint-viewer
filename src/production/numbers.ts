// All that a page can tell about how a factory works, and the same after a person changes the speed or the recipe of its machines.
import { markOf } from "../factory/marks.js";
import type { FactoryData } from "../factory/building-data.js";
import { Item } from "../items/item.js";
import { isPipe, speedOf } from "./joined.js";
import { pieceOf } from "./openings.js";
import { itemsOf, traceOf, type Branch } from "./lanes.js";
import { mostPower, piecePower, type Piece } from "./piece.js";
import type { Found } from "./problems.js";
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
/** If a line must carry more than it can, and not only because of the digits of a clock speed. */
export const isTooSlow = (flow: Flow | undefined) => !!flow && Math.abs(flow.perMinute) > flow.most * (1 + 1e-4);

export interface Numbers {
  /** What goes in and out, and the machines. */
  piece: Piece;
  /** By the id of the belt, the lift or the pipe. A line is not in the list if the machines do not tell what it carries. */
  flows: Map<string, Flow>;
  /** What comes in and goes out at each place of a splitter, a merger, a junction, a container or a sink, by its id. */
  branches: Map<string, Branch[]>;
  /** In MW: what it needs on average, the most that it needs at once, and what its generators make. */
  power: { consumption: number; maxConsumption: number; production: number };
  /** What a person should know: the problems of the piece, and the belts and the pipes that are too slow. */
  problems: Found[];
}

/** What each line carries, by its id, from its items (itemsOf) and its rate (flowsOf). */
export function flowsFrom({ buildings }: FactoryData, items: Map<string, string[]>, rates: Map<string, number>): Map<string, Flow> {
  const byId = new Map(buildings.map((b) => [b.id, b]));
  return new Map(
    [...rates].map(([id, perMinute]) => {
      const b = byId.get(id)!;
      return [id, { perMinute, items: (items.get(id) ?? []).map(Item.of), most: speedOf(b) ?? Infinity }];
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
    /** For each speed, the lines that are too slow, and the most that one of them must carry. */
    slow = new Map<string, { ids: string[]; items: Set<string>; rate: number }>();
  for (const [id, flow] of flows) {
    const b = byId.get(id)!,
      pipe = isPipe(b),
      mark = markOf(b),
      rate = Math.abs(flow.perMinute);
    if (!isTooSlow(flow)) continue;
    const key = `Mk.${mark} ${pipe ? "pipe" : b.type.startsWith("ConveyorLift") ? "lift" : "belt"}`,
      s = slow.get(key) ?? { ids: [], items: new Set(), rate: 0 };
    slow.set(key, { ids: [...s.ids, id], items: new Set([...s.items, ...flow.items.map((i) => i.key)]), rate: Math.max(s.rate, rate) });
  }
  return {
    piece,
    flows,
    branches: trace.branches,
    power: { consumption: piecePower(piece), maxConsumption: mostPower(piece), production: piece.production },
    problems: [
      ...[...slow].map(([key, { ids, items, rate }]): Found => {
        const text = perMinute(rate, key.endsWith("pipe"));
        return {
          kind: "too slow",
          text: ids.length === 1 ? `1 ${key} is too slow for the ${text} that it must carry.` : `${ids.length} ${key}s are too slow. They must carry up to ${text}.`,
          buildings: ids,
          items: [...items],
        };
      }),
      ...piece.problems,
    ],
  };
}

/**
 * How much faster than now the whole factory can run, if all its machines get a higher clock speed: until one of them is at 250%, or until the fastest belt or pipe
 * is full. belt and pipe are the marks of the fastest ones that there are.
 */
export function mostSpeed(
  factory: FactoryData,
  { piece, flows }: Pick<Numbers, "piece" | "flows"> = numbersOf(factory),
  { belt = BELTS.length, pipe = PIPES.length }: { belt?: number; pipe?: number } = {},
): number {
  const byId = new Map(factory.buildings.map((b) => [b.id, b])),
    lines = [...flows].map(([id, f]) => (isPipe(byId.get(id)!) ? PIPES[pipe - 1] : BELTS[belt - 1]) / Math.abs(f.perMinute));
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
