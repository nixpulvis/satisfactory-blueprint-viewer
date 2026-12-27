// What a page can tell about one building: what it is for, and what this one does. The numbers are from the data of game 1.0.
import { MAT, modColor } from "../model/index.js";
import { BELTS, PIPES, RECIPES, isFluid, itemName, powerOf } from "../plan/recipes.js";
import { LAYERS, kindOf, type Shape } from "./catalog.js";
import { words } from "./names.js";
import type { Blueprint, Building } from "./read.js";

/** How much of an item goes through a machine in a minute. */
export interface Rate {
  item: string;
  /** Items, or m³ of a fluid. */
  perMinute: number;
  fluid: boolean;
}

export interface About {
  name: string;
  /** The name of its layer, such as Machines. */
  group: string;
  /** What it is for. A building that this package does not know has none. */
  purpose?: string;
  /** What this one is set to, and its size: names and values for a list. */
  facts: [name: string, value: string][];
  /** What its recipe takes and makes at its clock speed. */
  recipe?: { name: string; in: Rate[]; out: Rate[] };
  /** The mod that has it, by the name of its folder. */
  mod?: string;
  /** Its color in the model as #rrggbb, if it is from a mod or if this package does not know it. */
  color?: string;
  /** Its shape in the model is a guess. */
  guess: boolean;
  /** How many the blueprint has, with this one. */
  count: number;
}

// The first pattern that fits the class of the building gives its purpose.
const PURPOSES: [RegExp, string][] = [
  [/^SmelterMk1/, "Melts one kind of ore into ingots."],
  [/^FoundryMk1/, "Melts two things together, such as iron ore and coal for steel."],
  [/^ConstructorMk1/, "Makes a part from one kind of item."],
  [/^AssemblerMk1/, "Makes a part from two kinds of items."],
  [/^ManufacturerMk1/, "Makes complex parts from three or four kinds of items."],
  [/^OilRefinery/, "Turns fluids and items into other fluids and items, such as crude oil into plastic."],
  [/^Blender/, "Mixes fluids with other fluids or with items."],
  [/^Packager/, "Puts fluids in containers, and takes them out again."],
  [/^HadronCollider/, "Makes items such as nuclear pasta, with a lot of power that goes up and down."],
  [/^Converter/, "Changes one resource into another."],
  [/^QuantumEncoder/, "Makes the most advanced parts of the game."],
  [/^GeneratorCoal/, "Burns coal, and needs water, to make power."],
  [/^GeneratorFuel/, "Burns liquid fuel to make power."],
  [/^GeneratorBiomass/, "Burns plants and other biomass to make power."],
  [/^GeneratorNuclear/, "Makes power from fuel rods and water, and leaves nuclear waste."],
  [/^PowerStorage/, "A battery. It keeps power that is left over, and gives it back when the factory needs more."],
  [/^StorageContainer/, "Keeps items. Belts can bring items in and take them out."],
  [/^StoragePlayer/, "A small box for your own items. No belt can join it."],
  [/^CentralStorage/, "Sends the items that it gets to the Dimensional Depot, where you can use them from any place."],
  [/^(PipeStorageTank|IndustrialTank)/, "Keeps a fluid between two pipes."],
  [/^ResourceSinkShop/, "Trades your coupons for buildings, parts and decorations."],
  [/^ResourceSink/, "Destroys the items that it gets, and gives points for them. The points become coupons."],
  [/^Mam/, "Does research on what you find in the world."],
  [/^(WorkBench|Workshop)/, "Here you make items or equipment by hand."],
  [/^ConveyorAttachmentMergerPriority/, "Joins up to three belts into one, and takes from the belts in the order that you set."],
  [/^ConveyorAttachmentMerger/, "Joins up to three belts into one."],
  [/^ConveyorAttachmentSplitterSmart/, "Splits one belt into up to three, with a filter for each output."],
  [/^ConveyorAttachmentSplitterProgrammable/, "Splits one belt into up to three, with more than one filter for each output."],
  [/^ConveyorAttachmentSplitter/, "Splits one belt evenly into up to three."],
  [/^ConveyorBelt/, "Moves items from one building to another."],
  [/^ConveyorLift/, "Moves items straight up or down."],
  [/^Conveyor(Pole|Ceiling)/, "Holds up a belt."],
  [/^PipelinePump/, "Pushes a fluid up to a higher place."],
  [/^PipelineJunction/, "Joins up to four pipes."],
  [/^Valve/, "Limits how much flows through a pipe, and stops it from flowing back."],
  [/^Pipeline(MK2)?(_NoIndicator)?$/i, "Moves a fluid from one building to another."],
  [/^Pipe(line)?.*Support/, "Holds up a pipe."],
  [/^PipeHyperStart/, "The way into a hypertube. Walk into its mouth, and the tube takes you to the other end. It gives the tube its power."],
  [/^PipeHyper$/, "A tube that you ride through yourself. It needs a Hypertube Entrance at an end where you get in."],
  [/^(HyperPole|HyperTubeWallSupport)/, "Holds up a hypertube."],
  [/^PowerLine/, "Brings power from one building to another."],
  [/^XmassLights/, "A string of lights for decoration."],
  [/^PowerPole/, "Joins power lines, so that power gets to the machines near it."],
  [/^PowerTower/, "Carries power lines over long distances."],
  [/^(PowerSwitch|PriorityPowerSwitch)/, "Turns the power for a part of the factory on and off."],
  [/^LightsControlPanel/, "Turns lights on and off, and sets their color."],
  [/^(StreetLight|Floodlight|CeilingLight)/, "Gives light at night."],
  [/^Ladder/, "Lets you climb up."],
  [/^RailroadTrack/, "The track for trains."],
  [/^StandaloneWidgetSign/, "A sign with a text or a picture that you choose."],
  [/^Roof/, "Covers a building."],
  [/^(Foundation|Flat_Frame|QuarterPipe)/, "A floor to build on."],
  [/Stair/, "Leads up to a higher floor."],
  [/^(Walkway|Catwalk)/, "A narrow path to walk on."],
  [/^(Fence|Railing|SM_Railing|Concrete_Barrier)/, "Stops you from walking over an edge."],
  [/^Ramp|^Inverted|^RampDouble/, "Leads up to a higher floor."],
  [/Wall/, "Closes the side of a building."],
  [/^(Pillar|Beam)/, "Holds up a building, or decorates it."],
];

/** The power that a generator makes at 100%, in MW. */
const MAKES: Record<string, number> = { GeneratorCoal: 75, GeneratorFuel: 250, GeneratorBiomass_Automated: 30, GeneratorNuclear: 2500 };
/** The power that these always need, in MW. The machines have theirs in the data of the recipes. */
const NEEDS: Record<string, number> = { ResourceSink: 30, PipelinePump: 4, PipelinePumpMk2: 8, PipeHyperStart: 10 };
const MORE: Record<string, [name: string, value: string]> = {
  StorageContainerMk1: ["Space", "24 slots"],
  StorageContainerMk2: ["Space", "48 slots"],
  StoragePlayer: ["Space", "25 slots"],
  PipeStorageTank: ["Space", "400 m³"],
  IndustrialTank: ["Space", "2,400 m³"],
  PowerStorageMk1: ["Space", "100 MWh"],
  PowerPoleMk1: ["Power lines", "up to 4"],
  PowerPoleMk2: ["Power lines", "up to 7"],
  PowerPoleMk3: ["Power lines", "up to 10"],
  PipelinePump: ["Lifts a fluid", "up to 20 m"],
  PipelinePumpMk2: ["Lifts a fluid", "up to 50 m"],
};

const number = (n: number, digits = 1) => n.toLocaleString("en-US", { maximumFractionDigits: digits });
const metres = (n: number) => `${number(n)} m`;
const lengthOf = (path: Building["path"] = []) => path.slice(1).reduce((sum, p, i) => sum + Math.hypot(...p.map((v, k) => v - path[i][k])), 0);
function sizeOf(s: Shape): string | undefined {
  if (s.is === "machine" || s.is === "box" || s.is === "floor") return [s.w, s.l, s.h].map((n) => number(n)).join(" × ") + " m";
  if (s.is === "wall") return `${number(s.w)} × ${number(s.h)} m`;
}

/** What to tell a person about one building of a blueprint. */
export function describeBuilding(b: Building, { buildings }: Pick<Blueprint, "buildings">): About {
  const kind = kindOf(b.type),
    { shape } = kind,
    facts: About["facts"] = [],
    fact = (name: string, value: string | undefined) => value && facts.push([name, value]),
    clock = b.clock ?? 1,
    made = b.recipeClass ? RECIPES[b.recipeClass] : undefined,
    // A mod can use the name of a building of the game for something else.
    known = !b.mod,
    about: About = {
      name: kind.name,
      group: LAYERS[kind.layer],
      facts,
      guess: !!kind.guess,
      count: buildings.filter((o) => o.type === b.type && o.mod === b.mod).length,
    };
  if (known) about.purpose = PURPOSES.find(([type]) => type.test(b.type))?.[1];
  if (b.mod) about.mod = b.mod;
  if (b.mod || kind.unknown) about.color = "#" + (b.mod ? modColor(b.mod) : MAT.alien.color.getHex()).toString(16).padStart(6, "0");

  if (b.recipe) {
    const rates = (list: [string, number][], k: number): Rate[] =>
      list.map(([item, n]) => ({ item: itemName(item), perMinute: ((n * 60) / made!.time) * clock * k, fluid: isFluid(item) }));
    about.recipe = { name: b.recipe, in: made ? rates(made.in, 1) : [], out: made ? rates(made.out, b.boost ?? 1) : [] };
  }
  if (b.recipe || Math.abs(clock - 1) > 0.0001) fact("Clock speed", `${number(clock * 100, 2)}%`);
  if (b.boost && b.boost > 1) fact("Output with Somersloops", `× ${number(b.boost, 2)}`);
  if (known) {
    if (made && made.machine === b.type) fact("Power it needs", `${number(powerOf(made, clock, b.boost))} MW${made.mw ? " on average" : ""}`);
    if (NEEDS[b.type]) fact("Power it needs", `${NEEDS[b.type]} MW`);
    if (MAKES[b.type]) fact("Power it makes", `${number(MAKES[b.type] * clock)} MW`);
    if (shape.is === "belt" || shape.is === "lift") fact("Speed", BELTS[shape.mark - 1] ? `up to ${number(BELTS[shape.mark - 1])} items a minute` : undefined);
    if (shape.is === "pipe") fact("Flow", `up to ${PIPES[/MK2/i.test(b.type) ? 1 : 0]} m³ a minute`);
    if (MORE[b.type]) facts.push(MORE[b.type]);
  }
  if (shape.is === "lift") fact("Height", b.top && metres(Math.abs(b.top[1])));
  else if (shape.is === "wire") fact("Length", b.line && metres(Math.hypot(...b.line[0].map((v, k) => v - b.line![1][k]))));
  else if (b.path) fact("Length", metres(lengthOf(b.path)));
  else if (shape.is === "beam") fact("Length", b.length ? metres(b.length) : undefined);
  if (b.wire) {
    const ends = b.wire.map((id) => buildings.find((o) => o.id === id)).map((o) => o && kindOf(o.type).name);
    if (ends[0] && ends[1]) fact("Joins", ends.join(" and "));
  }
  if (!kind.guess && !b.mod) fact("Size", sizeOf(shape));
  if (b.paint) fact("Paint", b.paint === "Slot0" ? "FICSIT orange" : words(b.paint));
  if (about.color) {
    facts.push(...(b.settings ?? []));
    fact("Class in the game's files", b.type);
    fact("Place from the middle", b.position.map((n) => number(n)).join(", ") + " m");
  }
  return about;
}
