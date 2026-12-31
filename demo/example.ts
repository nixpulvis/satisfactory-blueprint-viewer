// The factory that the page starts with: two blueprints, a belt that connects them, and a machine that has no blueprint. The items go along x,
// all places are in meters, and y is up. 30 Copper Ore/min become 30 Cable/min, and each machine works at 100%.
import { connectorsOf, placed, roundedSpline, type Blueprint, type Building, type Quat } from "../src/blueprint/index.js";
import type { Vec3 } from "../src/model/index.js";
import { RECIPES } from "../src/plan/index.js";

export const STEPS = [
  { name: "Two blueprints", text: "Each blueprint shows what it needs and makes." },
  { name: "Connect them", text: "A belt takes the ingots to the next blueprint." },
  { name: "Add a machine", text: "A single Constructor makes cable from the wire." },
];
/** The top of the floors, and the height of the connectors above it. */
const FLOOR = 1,
  UP = FLOOR + 1;

type End = [building: Building, name: string];

class Site {
  readonly buildings: Building[] = [];
  constructor(readonly name: string) {}

  /** turns are quarter turns around the vertical axis. */
  add(type: string, position: Vec3, more: Partial<Building> = {}, turns = 0): Building {
    const half = (turns * Math.PI) / 4,
      rotation: Quat = [0, Math.sin(half), 0, Math.cos(half)],
      b: Building = { id: `${this.name} ${this.buildings.length}`, type, position, rotation, scale: [1, 1, 1], ends: [], ...more };
    this.buildings.push(b);
    return b;
  }
  /** A machine that takes its items from -x and sends them to +x. */
  machine(recipeClass: string, x: number, z: number) {
    const { machine, name } = RECIPES[recipeClass];
    return this.add(machine, [x, FLOOR, z], { recipeClass, recipe: name, clock: 1 }, 1);
  }
  floor([x0, x1]: [number, number], [z0, z1]: [number, number]) {
    for (let x = x0 + 4; x < x1; x += 8) for (let z = z0 + 4; z < z1; z += 8) this.add("Foundation_8x1_01", [x, FLOOR / 2, z], { paint: "Concrete" });
  }
  /** A belt between two connectors, or from or to a place at the edge. corners are between them. */
  belt(from: End | Vec3, to: End | Vec3, corners: Vec3[] = []) {
    const points = [placeOf(from), ...corners, placeOf(to)],
      spline = roundedSpline(points.map((p) => p.map((v, i) => v - points[0][i]) as Vec3)),
      belt = this.add("ConveyorBeltMk1", points[0], { spline, path: spline.map((p) => p.at) });
    if (isEnd(from)) join([belt, "ConveyorAny0"], from);
    if (isEnd(to)) join([belt, "ConveyorAny1"], to);
    return belt;
  }
  wire(from: Building, to: Building) {
    this.add("PowerLine", [0, 0, 0], { wire: [from.id, to.id], line: [socketOf(from), socketOf(to)] });
  }
}

const isEnd = (e: End | Vec3): e is End => typeof e[0] === "object";
function placeOf(e: End | Vec3): Vec3 {
  if (!isEnd(e)) return e;
  const [b, name] = e;
  return placed(b, b.path ? (name === "ConveyorAny0" ? b.path[0] : b.path.at(-1)!) : connectorsOf(b.type).find((c) => c.name === name)!.at);
}
function join(a: End, b: End) {
  for (const [[building, name], [to, end]] of [
    [a, b],
    [b, a],
  ])
    building.ends!.push({ name, pipe: false, to: [to.id, end] });
}
/** Where a power line joins these buildings, from src/blueprint/power.ts. */
const SOCKETS: Record<string, Vec3> = { SmelterMk1: [2.2, 4.8, -3.1], ConstructorMk1: [2.1, 6.85, -4.7], PowerPoleMk1: [0, 7, 0] };
const socketOf = (b: Building) => placed(b, SOCKETS[b.type]);

function ingots() {
  const site = new Site("Copper Ingots");
  site.floor([-40, -24], [-8, 8]);
  const smelter = site.machine("Recipe_IngotCopper", -32, 0),
    pole = site.add("PowerPoleMk1", [-30, FLOOR, -6]);
  site.belt([-40, UP, 0], [smelter, "Input0"]);
  const out = site.belt([smelter, "Output2"], [-24, UP, 0]);
  site.wire(pole, smelter);
  return { site, pole, out };
}

function wires() {
  const site = new Site("Wire x2");
  site.floor([-16, 8], [-12, 12]);
  const splitter = site.add("ConveyorAttachmentSplitter", [-12, UP, 0]),
    merger = site.add("ConveyorAttachmentMerger", [5, UP, 0]),
    first = site.add("PowerPoleMk1", [-8.5, FLOOR, 0]),
    last = site.add("PowerPoleMk1", [1.5, FLOOR, 0]),
    into = site.belt([-16, UP, 0], [splitter, "Input1"]);
  site.wire(first, last);
  // One Constructor on each side of the splitter: its name of the output there, that of the input of the merger, and the side.
  for (const [output, input, side] of [
    ["Output2", "Input2", 1],
    ["Output3", "Input3", -1],
  ] as const) {
    const constructor = site.machine("Recipe_Wire", -4, side * 6);
    site.belt([splitter, output], [constructor, "Input0"], [[-12, UP, side * 6]]);
    site.belt([constructor, "Output0"], [merger, input], [[5, UP, side * 6]]);
    site.wire(first, constructor);
  }
  const out = site.belt([merger, "Output1"], [8, UP, 0]);
  return { site, first, last, into, out };
}

export interface Example {
  /** All that is there at this step, as one blueprint. */
  whole: Blueprint;
  /** The parts that nothing connects yet. With one part, this is the same as whole. */
  parts: Blueprint[];
}

/** The factory at a step of STEPS. A building has the same id at each step. */
export function example(step: number): Example {
  const [a, b, extra] = [ingots(), wires(), new Site("Between")],
    blueprint = (name: string, buildings: Building[]): Blueprint => ({ name, description: "", designer: [0, 0, 0], cost: [], buildings, gameBuild: 0 });
  if (step >= 1) {
    extra.belt([a.out, "ConveyorAny1"], [b.into, "ConveyorAny0"]);
    extra.wire(a.pole, b.first);
  }
  if (step >= 2) {
    extra.floor([16, 32], [-4, 4]);
    const constructor = extra.machine("Recipe_Cable", 24, 0);
    extra.belt([b.out, "ConveyorAny1"], [constructor, "Input0"]);
    extra.belt([constructor, "Output0"], [32, UP, 0]);
    extra.wire(b.last, constructor);
  }
  const whole = blueprint("Copper factory", [a, b].flatMap(({ site }) => site.buildings).concat(extra.buildings));
  return { whole, parts: step ? [whole] : [a, b].map(({ site }) => blueprint(site.name, site.buildings)) };
}
