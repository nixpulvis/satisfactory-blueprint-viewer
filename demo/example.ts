// The factory that the page starts with: a blueprint, a second one that feeds it, and a miner that has no blueprint. The files of the two are in
// public/blueprints, and tools/demo.mjs makes them. The items go along z, all places are in meters, and y is up.
import { roundedSpline, type Building } from "../src/blueprint/index.js";
import { Factory } from "../src/factory/index.js";
import type { Vec3 } from "../src/model/index.js";
import { RECIPES, extraction } from "../src/plan/index.js";

export const STEPS = [
  { name: "One blueprint", text: "It needs 60 Iron Ingots/min from outside." },
  { name: "Feed it", text: "A second blueprint makes the ingots from ore." },
  { name: "Add a miner", text: "A single Miner Mk.1 on a normal node gives the 60 ore/min." },
];
/** The names of the two files. */
export const [END, FEED] = ["Reinforced Iron Plates", "Iron Ingots"];

/** The length of the belts between the parts. */
const GAP = 12;
/** From the middle of a miner to its opening, at the height of a belt on the ground. It is the same as in Composer. */
const MINER_OUT: Vec3 = [0, 1, 8];

const plus = (a: Vec3, b: Vec3) => a.map((v, i) => v + b[i]) as Vec3;
const part = (id: string, type: string, position: Vec3, more: Partial<Building> = {}): Building => ({
  ...{ id, type, position, rotation: [0, 0, 0, 1], scale: [1, 1, 1] },
  ...more,
});
/** A belt from one place to another. Where it meets the open belt of a part, the two join. from is the building where it starts, if that is not in a part. */
function belt(id: string, start: Vec3, end: Vec3, from?: [id: string, name: string]): Building {
  const spline = roundedSpline([[0, 0, 0], end.map((v, i) => v - start[i]) as Vec3]);
  return part(id, "ConveyorBeltMk1", start, {
    spline,
    path: spline.map((p) => p.at),
    ends: [
      { name: "ConveyorAny0", pipe: false, ...(from && { to: from }) },
      { name: "ConveyorAny1", pipe: false },
    ],
  });
}
/** The place where the items come in or go out. */
function openingOf({ name, analysis }: Factory, out: boolean): Vec3 {
  const port = analysis.ports.find((p) => p.out === out && !p.pipe);
  if (!port) throw new Error(`${name} has no free belt`);
  return port.at;
}
/** The first power pole, by its id in the whole factory. In both files, that is the one at the belt that comes in. */
const poleOf = ({ name, buildings }: Factory) => `${name}/${buildings.find((b) => b.type.startsWith("PowerPole"))!.id}`;
const wire = (id: string, from: string, to: string) => part(id, "PowerLine", [0, 0, 0], { wire: [from, to] });

/** The factory at a step of STEPS. A building has the same id at each step. */
export function example(step: number, end: Factory, feed: Factory): Factory {
  if (!step) return new Factory({ name: end.name, description: end.description, designer: end.designer }).add({ id: end.name, factory: end });
  const into = openingOf(end, false),
    // It stands so that its output is in line with the belt.
    at: Vec3 = [0, 0, into[2] - GAP - openingOf(feed, true)[2]],
    buildings = [belt("belt for ingots", plus(openingOf(feed, true), at), into), wire("power for ingots", poleOf(end), poleOf(feed))];
  if (step > 1) {
    const to = plus(openingOf(feed, false), at),
      recipeClass = extraction("MinerMk1", "Desc_OreIron", "normal"),
      // It stands on the ground, and the blueprints on their floor.
      place: Vec3 = [to[0], 0, to[2] - GAP - MINER_OUT[2]];
    buildings.push(
      part("miner", "MinerMk1", place, {
        ...{ recipeClass, recipe: RECIPES[recipeClass].name, clock: 1 },
        ends: [{ name: "Output0", pipe: false, to: ["belt for ore", "ConveyorAny0"] }],
      }),
      belt("belt for ore", plus(place, MINER_OUT), to, ["miner", "Output0"]),
      wire("power for the miner", poleOf(feed), "miner"),
    );
  }
  return new Factory({ name: "Iron factory", buildings }).add({ id: end.name, factory: end }).add({ id: feed.name, factory: feed, at });
}
