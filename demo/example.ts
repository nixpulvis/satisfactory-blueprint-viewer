// The factory that the page starts with: a blueprint, a second one that feeds it, and a miner that has no blueprint. The files of the two are in
// public/blueprints, and tools/demo.mjs makes them. The items go along z, all places are in meters, and y is up.
import { placed, roundedSpline, type Blueprint, type Building } from "../src/blueprint/index.js";
import type { Vec3 } from "../src/model/index.js";
import { RECIPES, extraction, pieceOf } from "../src/plan/index.js";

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

/** The free end of a belt: its place, its building and the name of the end. */
interface Opening {
  at: Vec3;
  end: [id: string, name: string];
}

/** The blueprint at a different place along z. Two files can have the same ids, so each gets its name before them. */
function moved({ name, buildings }: Blueprint, z: number): Building[] {
  const idOf = (id: string) => `${name} ${id}`;
  return buildings.map((b) => ({
    ...b,
    id: idOf(b.id),
    position: [b.position[0], b.position[1], b.position[2] + z],
    ...(b.ends && { ends: b.ends.map((e) => ({ ...e, ...(e.to && { to: [idOf(e.to[0]), e.to[1]] as [string, string] }) })) }),
    ...(b.wire && { wire: [idOf(b.wire[0]), idOf(b.wire[1])] as [string, string] }),
    ...(b.holes && { holes: b.holes.map((id) => id && idOf(id)) as Building["holes"] }),
  }));
}

const opening = (buildings: Building[], name: string, out: boolean): Opening => {
  const port = pieceOf({ name, description: "", designer: [0, 0, 0], cost: [], buildings, gameBuild: 0 }).ports.find((p) => p.out === out && !p.pipe);
  if (!port) throw new Error(`${name} has no free belt`);
  return port;
};

/** All the buildings, with a belt from one opening to another. */
function connect(buildings: Building[], id: string, from: Opening, to: Opening): Building[] {
  const spline = roundedSpline([[0, 0, 0], to.at.map((v, i) => v - from.at[i]) as Vec3]),
    ends: [Opening, string][] = [
      [from, "ConveyorAny0"],
      [to, "ConveyorAny1"],
    ],
    belt: Building = {
      ...part(id, "ConveyorBeltMk1", from.at),
      spline,
      path: spline.map((p) => p.at),
      ends: ends.map(([{ end }, name]) => ({ name, pipe: false, to: end })),
    };
  return [
    ...buildings.map((b) => {
      const mine = ends.filter(([{ end }]) => end[0] === b.id);
      if (!mine.length) return b;
      const names = mine.map(([{ end }]) => end[1]);
      return {
        ...b,
        ends: [...(b.ends ?? []).filter((e) => !names.includes(e.name)), ...mine.map(([{ end }, name]) => ({ name: end[1], pipe: false, to: [id, name] as [string, string] }))],
      };
    }),
    belt,
  ];
}
const part = (id: string, type: string, position: Vec3): Building => ({ id, type, position, rotation: [0, 0, 0, 1], scale: [1, 1, 1] });
const wire = (id: string, from: Building, to: Building): Building => ({ ...part(id, "PowerLine", from.position), wire: [from.id, to.id] });
/** The first power pole. In both files, that is the one at the belt that comes in. */
const poleOf = (buildings: Building[]) => buildings.find((b) => b.type.startsWith("PowerPole"))!;

/** The factory at a step of STEPS, as one blueprint. A building has the same id at each step. */
export function example(step: number, end: Blueprint, feed: Blueprint): Blueprint {
  if (!step) return { ...end, buildings: moved(end, 0) };
  const last = moved(end, 0),
    into = opening(last, END, false),
    out = opening(feed.buildings, FEED, true),
    first = moved(feed, into.at[2] - GAP - out.at[2]);
  let all = connect([...last, ...first], "belt for ingots", opening(first, FEED, true), into);
  all.push(wire("power for ingots", poleOf(last), poleOf(first)));
  if (step > 1) {
    const to = opening(first, FEED, false),
      recipeClass = extraction("MinerMk1", "Desc_OreIron", "normal"),
      // It stands on the ground, and the blueprints on their floor.
      miner = { ...part("miner", "MinerMk1", [to.at[0], 0, to.at[2] - GAP - MINER_OUT[2]]), recipeClass, recipe: RECIPES[recipeClass].name, clock: 1, ends: [] };
    all = connect([...all, miner], "belt for ore", { at: placed(miner, MINER_OUT), end: [miner.id, "Output0"] }, to);
    all.push(wire("power for the miner", poleOf(first), miner));
  }
  return { ...end, name: "Iron factory", description: "", cost: [], buildings: all };
}
