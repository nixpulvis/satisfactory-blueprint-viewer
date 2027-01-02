// What buildings cost. The game gives the same back when the player deletes them.
import { distance, length, pathLength } from "../model/vectors.js";
import { shardsFor, somersloopSlots } from "../items/recipes.js";
import { placed, type BuildingData } from "./building-data.js";
import { LADDER_STEP } from "./catalog.js";
import { jointsOf } from "./power.js";
import costs from "./data/costs.json" with { type: "json" };
import { buildings, type Saved } from "./saved.js";
import { curve } from "./spline.js";

const SHARD = "Desc_CrystalShard",
  SLOOP = "Desc_WAT1",
  SLOOP_SLOT = 3;

/** What is in the slots for shards and Somersloops. The game takes the clock speed back if a machine does not have them. */
export function boosters({ clock = 1, boost = 1 }: BuildingData, slots: number[]): [item: string, count: number][] {
  const shards = shardsFor(clock),
    somersloops = Math.round((boost - 1) * (slots[SLOOP_SLOT] ?? 0));
  return slots.map((_, i) => (i < shards ? [SHARD, 1] : i === SLOOP_SLOT && somersloops > 0 ? [SLOOP, somersloops] : ["", 0]));
}

/** For how many meters a line costs what its recipe says. In the game's headers, pipes and hypertubes share one number for this. */
// TODO: verify in the game that a pipe and a hypertube cost 1 set for each 4 m, rounded to the nearest. The 4 m has no source.
const PIECE = (type: string) => (type.startsWith("Pipe") ? 4 : type.startsWith("RailroadTrack") ? 12 : 2);
/** The same for beams and power lines. The game rounds these up, and lines to the nearest. */
const BEAM_PIECE = 4,
  WIRE_PIECE = 25,
  ELEVATOR_PIECE = 4;
/**
 * How many times a building costs what its recipe says. The game gives this back when the player deletes the building,
 * so a cost that is too low gives free parts.
 */
function units(b: BuildingData) {
  // In the game a beam of 9 m costs 3, and one of 12.08 m costs 3 too.
  // TODO: verify in the game how much more than a multiple of 4 m is free. The 10 cm is a guess: it is between 8 cm and 1 m.
  if (b.type.startsWith("Beam") && b.length !== undefined) return Math.max(1, Math.ceil((b.length - 0.1) / BEAM_PIECE));
  // TODO: verify in the game that a ladder costs 2 Iron Rods for each segment of 2 m, and not once.
  if (b.type === "Ladder" && b.length !== undefined) return Math.max(1, Math.round(b.length / LADDER_STEP));
  // TODO: verify in the game that a Personnel Elevator costs 1 set for each section of 4 m. Its cost grows with its height, but the step is a guess.
  if (b.type === "Elevator" && b.length !== undefined) return Math.max(1, Math.ceil(b.length / ELEVATOR_PIECE));
  if (b.type === "PowerLine" && b.line) return Math.max(1, Math.ceil(distance(...b.line) / WIRE_PIECE));
  // The game counts the length of the curve. path can be only the points of it.
  const line = b.spline ? curve(b.spline) : b.path,
    path = line ? pathLength(line) : b.top && length(b.top);
  return path === undefined ? 1 : Math.max(1, Math.round(path / PIECE(b.type)));
}

/** The cost of buildings: the class name of each item, such as `Desc_IronPlate`, and its amount. */
export type Cost = [item: string, count: number][];
/** Add up costs. */
export function sumCosts(costs: Cost[]): Cost {
  const sum = new Map<string, number>();
  for (const [item, n] of costs.flat()) sum.set(item, (sum.get(item) ?? 0) + n);
  return [...sum];
}
/** The same, with the most of an item first, for a person. */
export const sortedCost = (cost: Cost): Cost => cost.toSorted((a, b) => b[1] - a[1]);
/** What the buildings cost that nobody measured in a file, such as a miner, which no blueprint can have. Each machine has three slots for Power Shards. */
const others = new Map(
  Object.entries(costs as unknown as Record<string, Cost>).map(([type, cost]): [string, Pick<Saved, "cost" | "parts">] => [
    type,
    { cost, parts: { InventoryPotential: { class: "", flags: 0, slots: [1, 1, 1, somersloopSlots(type)] } } },
  ]),
);
/** What one building costs, with what is in its slots. It is undefined if this library does not know this type. */
export function costOf(b: BuildingData, saved: Pick<Saved, "cost" | "parts"> | undefined = buildings[b.type] ?? others.get(b.type)): Cost | undefined {
  if (!saved) return;
  const { cost = [], parts } = saved;
  return sumCosts([cost.map(([item, n]) => [item, n * units(b)]), boosters(b, parts?.InventoryPotential?.slots ?? []).filter(([, n]) => n)]);
}
/** A power line with its two ends, which its cost needs. Without them, it joins the first connector of each building. */
export function hung(b: BuildingData, find: (id: string) => BuildingData | undefined): BuildingData {
  if (!b.wire || b.line) return b;
  const [from, to] = b.wire.map(find);
  return from && to ? { ...b, line: [plugOf(from), plugOf(to)] } : b;
}
/** The first connector of a building for a power line. */
export const plugOf = (b: BuildingData) => placed(b, jointsOf(b.type)[0] ?? [0, 0, 0]);
