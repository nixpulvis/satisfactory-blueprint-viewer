// All that a page can tell about how a blueprint works, and the same after a person changes the speed or the recipe of its machines.
import { markOf } from "../blueprint/marks.js";
import type { Blueprint, Building } from "../blueprint/read.js";
import { pieceOf } from "./items.js";
import { flowsOf, itemsOf } from "./lanes.js";
import { mostPower, piecePower, type Piece } from "./piece.js";
import { BELTS, LEAST_CLOCK, MOST_CLOCK, PIPES, RECIPES, boostOf, isGenerator, isMachine, number, sloopsIn } from "./recipes.js";

/** What goes through a belt, a lift or a pipe. */
export interface Flow {
  /** Items or m³ in a minute. In a pipe, a number below 0 goes against its path. */
  perMinute: number;
  /** The items, if the machines tell. More than one can be on a belt. */
  items: string[];
  /** The most that it can carry. */
  most: number;
}

export interface Numbers {
  /** What goes in and out, and the machines. */
  piece: Piece;
  /** By the id of the belt, the lift or the pipe. A line is not in the list if the machines do not tell what it carries. */
  flows: Map<string, Flow>;
  /** In MW: what it needs on average, the most that it needs at once, and what its generators make. */
  power: { needs: number; most: number; makes: number };
  /** What a person should know: the notes of the piece, and the belts and the pipes that are too slow. */
  notes: string[];
}

export function numbersOf(blueprint: Blueprint): Numbers {
  const piece = pieceOf(blueprint),
    itemAt = new Map(piece.ports.map((p) => [p.id, p.items[0]])),
    items = itemsOf(blueprint, (p) => itemAt.get(p.id), piece),
    byId = new Map(blueprint.buildings.map((b) => [b.id, b])),
    flows = new Map<string, Flow>(),
    /** For each speed, how many lines are too slow, and the most that one of them must carry. */
    slow = new Map<string, { count: number; rate: number }>();
  for (const [id, perMinute] of flowsOf(blueprint, (p) => itemAt.get(p.id), piece)) {
    const b = byId.get(id)!,
      pipe = b.type.startsWith("Pipeline"),
      mark = markOf(b),
      most = (pipe ? PIPES : BELTS)[mark - 1] ?? Infinity,
      rate = Math.abs(perMinute);
    flows.set(id, { perMinute, items: items.get(id) ?? [], most });
    if (rate <= most * (1 + 1e-4)) continue;
    const key = `Mk.${mark} ${pipe ? "pipe" : b.type.startsWith("ConveyorLift") ? "lift" : "belt"}`,
      s = slow.get(key) ?? { count: 0, rate: 0 };
    slow.set(key, { count: s.count + 1, rate: Math.max(s.rate, rate) });
  }
  return {
    piece,
    flows,
    power: { needs: piecePower(piece), most: mostPower(piece), makes: piece.makes },
    notes: [
      ...[...slow].map(([key, { count, rate }]) => {
        const per = key.endsWith("pipe") ? " m³/min" : "/min";
        return count === 1
          ? `1 ${key} is too slow for the ${number(rate)}${per} that it must carry.`
          : `${count} ${key}s are too slow. They must carry up to ${number(rate)}${per}.`;
      }),
      ...piece.notes,
    ],
  };
}

/** What a person can set on a machine or a generator. What is not here stays as it is in the file. */
export interface Setting {
  /** The key of the recipe in RECIPES (recipesOf). For a generator, it is what it burns. */
  recipe?: string;
  /** The clock speed: 1 is 100%. It stays between 1% and 250%, as in the game. */
  clock?: number;
  /** The number of Somersloops. */
  sloops?: number;
}

export const canSet = (b: Building) => !b.mod && (isMachine(b.type) || isGenerator(b.type));
/** The number of Somersloops in a machine. */
export const sloopsOf = (b: Building) => Math.round(((b.boost ?? 1) - 1) * sloopsIn(b.type));

/** The blueprint with other settings, by the id of the building. The first blueprint does not change. */
export function withSettings(blueprint: Blueprint, settings: ReadonlyMap<string, Setting>): Blueprint {
  return {
    ...blueprint,
    buildings: blueprint.buildings.map((b) => {
      const { recipe, clock, sloops } = settings.get(b.id) ?? {},
        own = recipe && Object.hasOwn(RECIPES, recipe) && RECIPES[recipe].machine === b.type ? recipe : undefined;
      if (!canSet(b) || (!own && clock === undefined && sloops === undefined)) return b;
      return {
        ...b,
        ...(own && { recipeClass: own, recipe: RECIPES[own].name }),
        ...(clock !== undefined && { clock: Math.min(MOST_CLOCK, Math.max(LEAST_CLOCK, clock)) }),
        ...(sloops !== undefined && { boost: boostOf(b.type, Math.min(sloopsIn(b.type), Math.max(0, Math.round(sloops)))) }),
      };
    }),
  };
}
