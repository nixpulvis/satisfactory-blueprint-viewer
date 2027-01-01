// All that a player builds in the game: each building with what is known about it. What needs more than a place has a class of its own, such as a Machine,
// a Belt or a Smart Splitter, and all others are a Building.
import * as THREE from "three";
import { kindOf, type BuildingType, type Layer, type SignSize } from "./catalog.js";
import { connectorsOf } from "./connectors.js";
import { drawBuilding } from "./draw.js";
import { iconOf } from "./icons.js";
import { jointsOf } from "./power.js";
import { placed, turned, type BuildingData, type End, type OutputRule, type Quat } from "./building-data.js";
import { markOf, withMark } from "./marks.js";
import { textOf } from "./texts.js";
import { costOf, sortedCost, type Cost } from "./cost.js";
import { isItem, usualPaint } from "./saved.js";
import { curve, roundedSpline } from "./spline.js";
import { machineTip } from "../model/machines.js";
import { beltMaterial, pipeMaterial } from "../model/materials.js";
import { Model, type Vec3 } from "../model/index.js";
import { distance, length, minus } from "../model/vectors.js";
import { wireCurve } from "../model/parts.js";
import { LONGEST, wayBetween, type Footprint, type Opening, type Way } from "./between.js";
import { isOutAt, keyIn, recipeIn, rulesAt } from "../production/joined.js";
import { outlineOf } from "../production/piece.js";
import {
  BELTS,
  EXTRACTOR_TYPES,
  GENERATOR_TYPES,
  LEAST_CLOCK,
  MOST_CLOCK,
  PIPES,
  PURITIES,
  RECIPES,
  boostOf,
  generatorPower,
  isExtractor,
  isGenerator,
  isMachine,
  isRecipe,
  powerAt,
  recipesOf,
  markFor,
  shardsFor,
  somersloopSlots,
  somersloopsIn,
  type ExtractorType,
  type GeneratorType,
  type MachineType,
  type Purity,
} from "../items/recipes.js";
import { consumptionOf } from "../production/works.js";
import { Recipe, itemRates, type ItemList } from "../items/recipe.js";
import { Item } from "../items/item.js";
import type { Setting } from "../production/numbers.js";

/** A place where a belt or a pipe joins a building. */
export interface BuildingPort {
  /** The building that has it. */
  building: Building;
  /** The name in the game, as in `ends`. */
  name: string;
  /** If things come out of it. A pipe of a junction or a buffer can go both ways, and then it is not set. */
  out?: boolean;
  pipe: boolean;
  /** The place in the factory. */
  at: Vec3;
  /** The direction out of the building. */
  way: Vec3;
  /** What the recipe of a machine can bring through it. An empty list is anything, or that no recipe is set. */
  items: Item[];
}

/** The place, the turn and the paint of a building. The constructor of each building that has a place accepts these options. */
export interface PlaceOptions extends Pick<BuildingData, "paint" | "ends"> {
  /** Without it, it gets one of its own. */
  id?: string;
  /** The middle of its bottom. The origin of a small part, such as a splitter, is its middle. */
  at?: Vec3;
  /** Quarter turns, as in the models. For another direction, there is `rotation`. */
  turns?: number;
  rotation?: Quat;
}
/** The size of a building in meters, before you turn it. */
export interface Size {
  /** Along x. */
  width: number;
  /** Along z. */
  length: number;
  height: number;
}
export interface BuildingOptions extends PlaceOptions, Pick<BuildingData, "stops" | "reversed"> {
  /** The height of a ladder, a Personnel Elevator, a Conveyor Pole or a pipe support, or of the floor that a floor hole goes through. All others have one size, and take none. */
  height?: number;
}
export interface MachineOptions extends PlaceOptions, Pick<Setting, "recipe" | "clock" | "somersloops"> {}
export interface GeneratorOptions extends PlaceOptions, Pick<Setting, "fuel" | "clock"> {}
export interface ExtractorOptions extends PlaceOptions, Pick<Setting, "item" | "purity" | "clock"> {}

/** A cost with its items. */
export const itemsIn = (cost: Cost) => cost.map(([key, count]): [item: Item, count: number] => [Item.of(key), count]);
const hasSettings = ({ type, mod }: Pick<BuildingData, "type" | "mod">) => !mod && (isMachine(type) || isGenerator(type));
const quarter = (turns: number): Quat => [0, Math.sin((turns * Math.PI) / 4), 0, Math.cos((turns * Math.PI) / 4)];
let made = 0;

/** The openings of a new building, as a file has them. Nothing joins them yet. */
const freeEnds = (type: string) => {
  const ends = connectorsOf(type).map(({ name, pipe }) => ({ name, pipe }));
  return ends.length ? ends : undefined;
};

/** The values that are set. Thus a building does not have a list of names without a value. */
const given = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;

/** If a player chooses how high it is. */
const isStretched = (type: string) => {
  const { shape: s } = kindOf(type);
  return s.is === "support" || s.is === "ladder" || s.is === "elevator" || (s.is === "hole" && !s.wall);
};

/** The name of the class for a type of building, if it is not only a Building. */
const classOf = (b: Pick<BuildingData, "type" | "mod">): keyof typeof CLASSES | undefined =>
  hasSettings(b) ? (isGenerator(b.type) ? "Generator" : isExtractor(b.type) ? "Extractor" : "Machine") : b.mod ? undefined : TYPES.find(([types]) => types.test(b.type))?.[1];

/**
 * Anything that a player builds in the game. Classes such as `Machine` and `Belt` extend `Building`. Use `Building` itself for everything without a class of
 * its own, such as a power pole, a container, a wall or a railing. `type` is the class name in the game, without `Build_` and `_C`.
 * The values come from the blueprint file (`BuildingData`). All other information comes from the data of the game for that type.
 */
export class Building implements BuildingData {
  declare id: string;
  declare type: string;
  declare classPath?: string;
  declare mod?: string;
  declare settings?: BuildingData["settings"];
  declare position: Vec3;
  declare rotation: Quat;
  declare scale: Vec3;
  declare stops?: BuildingData["stops"];
  declare paint?: string;
  declare reversed?: boolean;
  declare ends?: BuildingData["ends"];

  constructor(
    type: BuildingType | (string & {}),
    { id = `${type} ${++made}`, at = [0, 0, 0], turns = 0, rotation = quarter(turns), height, paint, ends = freeEnds(type), stops, reversed }: BuildingOptions = {},
  ) {
    const own = classOf({ type });
    if (new.target === Building && own) throw new Error(`${kindOf(type).name} has a class of its own. Make it with new ${own}.`);
    if (height !== undefined && !isStretched(type)) throw new Error(`${kindOf(type).name} has one size, and takes no height.`);
    if (height !== undefined && !(height > 0)) throw new RangeError("A height must be more than 0 m.");
    this.set({ id, type, position: at, rotation, scale: [1, 1, 1], length: height, paint, ends, stops, reversed });
  }
  /** Give it values of the file. */
  protected set(values: Partial<BuildingData>) {
    Object.assign(this, given(values));
  }

  /** The building with the values of a file, in the class for its type: a Machine, a Belt, a Splitter and so on. */
  static from(data: BuildingData): Building {
    if (data instanceof Building) return data;
    const own = classOf(data),
      building: Building = Object.assign(Object.create((own ? CLASSES[own] : Building).prototype), data);
    // A file can have what this library does not know, such as the recipe of a mod.
    if (building instanceof Machine) checkSettings(building);
    return building;
  }

  /** The name in the game. */
  get name(): string {
    return kindOf(this.type).name;
  }
  /** The text of the game about it. A building of a mod has none. */
  get description(): string | undefined {
    return textOf(this)?.text;
  }
  /**
   * What it costs to build: each item, and how many. It counts the length of what has one, and the Power Shards and
   * Somersloops in a machine. It is undefined if this library does not know it, as for a building of a mod.
   */
  get cost(): [item: Item, count: number][] | undefined {
    const cost = this.mod ? undefined : costOf(this);
    return cost && itemsIn(sortedCost(cost));
  }
  /** The power that it needs in MW while it works, as the game says it. A machine without a recipe needs none, and one with a recipe that changes its power has the average. */
  get consumption(): number {
    return consumptionOf(this);
  }
  /** The number of its icon in the game, for the `icon` of a Factory. */
  get icon(): number | undefined {
    return iconOf(`Build_${this.type}`);
  }
  /** The paint that the game gives it when it is new, such as Slot16 for a foundation. `paint` is the one that it has. */
  get usualPaint(): string {
    return usualPaint(this.type);
  }
  /** The place in the factory of a point of the building, such as a point of its path. */
  toWorld(point: Vec3): Vec3 {
    return placed(this, point);
  }
  /** The places where a Power Line can join it. It is empty if it has none, or if nobody measured them. */
  get powerConnectors(): Vec3[] {
    return jointsOf(this.type).map((p) => placed(this, p));
  }
  /** If its shape or its size is a guess, because this library does not know it well. */
  get isGuess(): boolean {
    return !!kindOf(this.type).guess;
  }
  /** The kind of thing that it is. A page can hide one layer of a model. */
  get layer(): Layer {
    return kindOf(this.type).layer;
  }
  /** Its size before it is turned, in meters. A line has the size of the space that it takes. */
  get size(): Size {
    const { shape: s } = kindOf(this.type);
    if (s.is === "machine" || s.is === "box" || s.is === "floor") return { width: s.w, length: s.l, height: s.h };
    const { min, max } = this.box,
      [width, height, length] = max.sub(min).toArray();
    return { width, length, height };
  }
  /** The middle of its top, or the place on a machine where its plate points to. A label looks good there. */
  get tip(): Vec3 {
    const { shape: s } = kindOf(this.type);
    if (s.is === "machine") return placed(this, machineTip({ kind: s.kind, at: [0, 0, 0], width: s.w, length: s.l, height: s.h }));
    const { min, max } = this.box;
    return placed(this, [(min.x + max.x) / 2, max.y, (min.z + max.z) / 2]);
  }
  /** The space that its model takes, as the building sees it. */
  private get box(): THREE.Box3 {
    const { type, path, top, length, line }: BuildingData = this,
      model = new Model(undefined as never);
    return new THREE.Box3().setFromObject(
      drawBuilding(model, model.root, { id: "", type, path, top, length, line, position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] }),
    );
  }
  /** The places where belts and pipes join it, measured in blueprints that the game saved. */
  get ports(): BuildingPort[] {
    const { needs, makes } = this.handled;
    return connectorsOf(this.type).map(({ name, pipe, at, way }) => {
      // The names of the others, such as Connection0 of a junction, do not tell it. A machine always knows: its other openings take something.
      const out = this instanceof Machine || /input|output|^ConveyorAny/i.test(name) ? isOutAt(this, name) : undefined;
      return {
        building: this,
        name,
        ...(out !== undefined && { out }),
        pipe,
        at: placed(this, at),
        way: turned(this.rotation, way),
        items: (out ? makes : needs).filter((item) => item.isFluid === pipe),
      };
    });
  }
  /** The `ports` where something goes in. A pipe of a junction or a buffer can go both ways, thus it is an input and an output. */
  get inputs(): BuildingPort[] {
    return this.ports.filter((p) => p.out !== true);
  }
  /** The `ports` where something comes out. */
  get outputs(): BuildingPort[] {
    return this.ports.filter((p) => p.out !== false);
  }
  /** What goes in and out. Only a machine has it. */
  protected get handled(): { needs: Item[]; makes: Item[] } {
    return { needs: [], makes: [] };
  }

  /** Draw it in a model, or in one group of the model. moving says if items move on a belt or a lift. It gives the new group. */
  draw(model: Model, { group = model.root, moving }: { group?: THREE.Object3D; moving?: boolean } = {}): THREE.Group {
    return drawBuilding(model, group, this, { moving });
  }
}

/** The buildings of a factory. It works out its results one time, thus they stay as they are. */
const placedInFactory = new WeakSet<Building>();
/** Say that a building is in a factory now. */
export const place = (b: Building) => void placedInFactory.add(b);
function checkFree(b: Building) {
  if (placedInFactory.has(b))
    throw new Error(`This ${b.name} is in a factory. Change it before that, or make a new factory with other buildings, for example with withSettings or withMarks.`);
}
/**
 * A value of a machine that is checked each time somebody sets it. It stays a value of the machine, not of its class, because a copy ({ ...machine }) and a
 * message to a worker have only those.
 */
function checked<T>(machine: Machine, name: string, start: T | undefined, check: (value: T) => void) {
  let now = start;
  Object.defineProperty(machine, name, {
    enumerable: true,
    configurable: true,
    get: () => now,
    set(value: T | undefined) {
      checkFree(machine);
      if (value !== undefined) check(value);
      now = value;
    },
  });
}
/** Check each new setting of a machine. */
function checkSettings(machine: Machine) {
  // A file has only the keys.
  const { recipe, fuel, item, purity }: BuildingData = machine,
    itemOf = (value: typeof item) => (value ? Item.of(keyIn(value)!) : undefined);
  checked(machine, "recipe", recipe ? Recipe.of(keyIn(recipe)!) : undefined, (value) => {
    if (!machine.recipes.includes(value)) throw new Error(`${machine.name} has no recipe ${value.name}.`);
  });
  checked(machine, "clock", machine.clock, (value) => {
    if (!(value >= Machine.minClock && value <= Machine.maxClock)) throw new RangeError(`The clock speed must be from ${Machine.minClock * 100}% to ${Machine.maxClock * 100}%.`);
  });
  if (machine instanceof Generator)
    checked(machine, "fuel", itemOf(fuel), (value) => {
      if (!machine.fuels.includes(value)) throw new Error(`${machine.name} does not burn ${value.name}.`);
    });
  if (machine instanceof Extractor) {
    checked(machine, "item", itemOf(item), (value) => {
      if (!machine.items.includes(value)) throw new Error(`${machine.name} takes no ${value.name}.`);
    });
    checked(machine, "purity", purity, (value) => {
      if (!Object.hasOwn(PURITIES, value)) throw new Error(`No node has the purity ${value}.`);
      if (machine.type === "WaterPump" && value !== "normal") throw new Error("Water has no purity.");
    });
  }
}

/**
 * A machine with a recipe and a clock speed. Set both in the constructor or later. To change a machine that is already in a factory, call `withSettings` of
 * the factory. `Generator` and `Extractor` are also machines, but they have no recipe.
 */
export class Machine extends Building {
  declare type: MachineType | GeneratorType | ExtractorType;
  /** Its recipe, one of `recipes`. A new machine has none. */
  declare recipe?: Recipe;
  /** The clock speed: 1 is 100%, which is also what it has if it is not set. */
  declare clock?: number;
  /** How much more it makes with its Somersloops: 2 is the double. */
  declare readonly boost?: number;

  /** The lowest clock speed, 1%. */
  static readonly minClock = LEAST_CLOCK;
  /** The highest clock speed, 250%, with three Power Shards. */
  static readonly maxClock = MOST_CLOCK;
  /** The Power Shards that a clock speed needs. */
  static powerShardsFor(clock: number): number {
    return shardsFor(clock);
  }
  /** How much more power a machine needs at a clock speed than at 100%. It is 2.5 at 200%. Only the machines whose power changes with their recipe follow another curve. */
  static powerFactor(clock: number): number {
    return powerAt(1, clock);
  }

  constructor(type: MachineType, { recipe, clock, somersloops, ...options }: MachineOptions = {}) {
    super(type, options);
    const own = classOf({ type }) ?? "Building";
    if (own === "Building" || !(this instanceof CLASSES[own]) || ((new.target as unknown) === Machine && own !== "Machine"))
      throw new Error(`${this.name} ${own === "Building" ? "is no machine" : "has a class of its own"}. Make it with new ${own}("${type}").`);
    checkSettings(this);
    this.recipe = recipe;
    this.clock = clock;
    if (somersloops !== undefined) this.somersloops = somersloops;
  }

  /** What it can make, by name, with the alternate recipes last. */
  get recipes(): Recipe[] {
    return recipesOf(this.type).filter(isRecipe).map(Recipe.of);
  }
  /** What it takes and makes in a minute, at its clock speed and with its Somersloops. Until it has a recipe, a fuel or an item, both lists are empty. */
  get rates(): { in: ItemList; out: ItemList } {
    const recipe = this.made;
    return recipe ? itemRates(recipe, this.clock, this.boost) : { in: [], out: [] };
  }
  /** The Power Shards that its clock speed needs. */
  get powerShards(): number {
    return Machine.powerShardsFor(this.clock ?? 1);
  }
  /** The Somersloops in it. */
  get somersloops(): number {
    return somersloopsIn(this.type, this.boost);
  }
  set somersloops(somersloops: number) {
    checkFree(this);
    if (!(Number.isInteger(somersloops) && somersloops >= 0 && somersloops <= this.somersloopSlots))
      throw new RangeError(`${this.name} has room for ${this.somersloopSlots} Somersloops.`);
    this.set({ boost: boostOf(this.type, somersloops) });
  }
  /** How many Somersloops fit in it. */
  get somersloopSlots(): number {
    return somersloopSlots(this.type);
  }
  /** What it does. */
  protected get made() {
    return recipeIn(this);
  }
  protected override get handled() {
    return { needs: this.made?.in.map(([item]) => Item.of(item)) ?? [], makes: this.made?.out.map(([item]) => Item.of(item)) ?? [] };
  }
}

/** A generator that makes power from a fuel, such as a Coal-Powered Generator. Set the fuel in the constructor or later. */
export class Generator extends Machine {
  /** All types of them. */
  static readonly types: readonly GeneratorType[] = GENERATOR_TYPES;

  declare type: GeneratorType;
  /** It has none, because it burns a fuel. */
  declare recipe?: undefined;
  /** What it burns, one of `fuels`. A new generator has none, and a file does not say it. */
  declare fuel?: Item;

  constructor(type: GeneratorType, { fuel, clock, ...options }: GeneratorOptions = {}) {
    super(type as never, { clock, ...options });
    this.fuel = fuel;
  }
  /** What it can burn, by name. */
  get fuels(): Item[] {
    return recipesOf(this.type).map((key) => Item.of(RECIPES[key].in[0][0]));
  }
  /** The power that it makes in MW. Without a fuel, it makes none. */
  get production(): number {
    return this.made ? generatorPower(this.type, this.clock) : 0;
  }
}

/** A machine that extracts a resource: a miner, an Oil Extractor, a Water Extractor or a Resource Well Extractor. */
export class Extractor extends Machine {
  /** All types of them. */
  static readonly types: readonly ExtractorType[] = EXTRACTOR_TYPES;
  /** How much more or less than a normal node each purity gives. */
  static readonly purities: Readonly<Record<Purity, number>> = PURITIES;

  declare type: ExtractorType;
  /** It has none, because it takes what its node has. */
  declare recipe?: undefined;
  /** What its node has, one of `items`. A new one has none, and a file does not say it. A Water Extractor does not need it, because it takes only water. */
  declare item?: Item;
  /** The purity of its node. It is normal if it is not set. Water has none. */
  declare purity?: Purity;

  constructor(type: ExtractorType, { item, purity, clock, ...options }: ExtractorOptions = {}) {
    super(type as never, { clock, ...options });
    this.item = item;
    this.purity = purity;
  }
  /** What it can take from a node, by name. */
  get items(): Item[] {
    return [...new Set(recipesOf(this.type).map((key) => Item.of(RECIPES[key].out[0][0])))];
  }
}

/** The options that all buildings along a line share. */
export interface LineOptions extends Pick<PlaceOptions, "id" | "paint" | "ends"> {
  /** The radius of the round corners in meters. In the game, the smallest one is 2 m. */
  radius?: number;
}
export interface MarkedLineOptions extends LineOptions {
  /** The Mk. of it. */
  mark?: number;
}

/** The two ends of a belt, a lift or a pipe. Nothing joins them yet. */
const openEnds = (name: string, pipe: boolean) => [0, 1].map((i) => ({ name: name + i, pipe }));
const CONVEYOR = "ConveyorAny",
  PIPELINE = "PipelineConnection";
export function checkMark(name: string, mark: number, speeds: number[]) {
  if (!speeds[mark - 1]) throw new RangeError(`There is no ${name} Mk.${mark}. The marks are 1 to ${speeds.length}.`);
}
function setMark(line: Building, name: string, mark: number, speeds: number[]) {
  checkFree(line);
  checkMark(name, mark, speeds);
  line.type = withMark(line.type, mark);
}

/**
 * An end of a new belt or pipe: a building, one of its openings (`inputs`, `outputs` or `ports`), or a place. If the end is a building, the line uses the
 * opening with the shortest path.
 */
export type LineEnd = Building | BuildingPort | Vec3;
const isPlace = (end: LineEnd | (Vec3 | BuildingPort)[]): end is Vec3 => Array.isArray(end) && typeof end[0] === "number";
const buildingOf = (end: LineEnd) => (end instanceof Building ? end : isPlace(end) ? undefined : end.building);
const nameOf = (pipe: boolean) => (pipe ? "Pipeline" : "Conveyor Belt");

/** Say it if a line can't start or end at an opening. */
function checkPort(port: BuildingPort | undefined, pipe: boolean, start: boolean): BuildingPort {
  if (!port) throw new Error(`The ${start ? "start" : "end"} of a ${nameOf(pipe)} is an opening that the building does not have.`);
  if (port.pipe !== pipe || port.out === !start) throw new Error(`A ${nameOf(pipe)} can't ${start ? "start" : "end"} at ${port.name} of the ${port.building.name}.`);
  return port;
}
/** The openings where a new line can start or end. */
function openingsOf(end: Building | BuildingPort, pipe: boolean, start: boolean): BuildingPort[] {
  if (!(end instanceof Building)) return [checkPort(end, pipe, start)];
  const open = (start ? end.outputs : end.inputs).filter((p) => p.pipe === pipe);
  if (open.length) return open;
  throw new Error(
    end.ports.length
      ? `The ${end.name} has no ${start ? "output" : "input"} for a ${nameOf(pipe)}.`
      : `This library does not know where a ${nameOf(pipe)} joins the ${end.name}. Give a place there.`,
  );
}
function footprintOf(b: Building): Footprint {
  const corners = outlineOf(b),
    side = (of: (...n: number[]) => number): [number, number] => [of(...corners.map((p) => p[0])), of(...corners.map((p) => p[2]))];
  return { min: side(Math.min), max: side(Math.max) };
}
/** The two ends of a line in the file, with the openings that they join. */
const endsAt = (ports: (BuildingPort | undefined)[], pipe: boolean) =>
  openEnds(pipe ? PIPELINE : CONVEYOR, pipe).map((end, i): End => ({ ...end, ...(ports[i] && { to: [ports[i].building.id, ports[i].name] }) }));
/** The points and the ends of a belt or a pipe that finds its way. Of all openings, it takes the two with the shortest way. */
function between(from: LineEnd, to: LineEnd, pipe: boolean, radius?: number) {
  const names = [from, to].map((end) => (isPlace(end) ? `[${end.join(", ")}]` : `the ${buildingOf(end)!.name}`)).join(" to "),
    line = nameOf(pipe),
    around = [from, to].flatMap((end) => {
      const b = buildingOf(end);
      return b && !(b instanceof Line) ? footprintOf(b) : [];
    }),
    [starts, stops] = [from, to].map((end, i) => (isPlace(end) ? undefined : openingsOf(end, pipe, !i))),
    /** A line can come to a place from each side. */
    sidesOf = (at: Vec3, [x, , z]: Vec3): Opening[] => [[-x, -z], [x, z], [-z, x], [z, -x]].map(([wx, wz]) => ({ at, way: [wx, 0, wz] })), // prettier-ignore
    problems = new Set<string>(),
    isPort = (end: Opening | BuildingPort): end is BuildingPort => "building" in end;
  let best: (Way & { ports: (BuildingPort | undefined)[] }) | undefined;
  for (const start of starts ?? sidesOf(from as Vec3, stops?.[0].way ?? [1, 0, 0]))
    for (const end of stops ?? sidesOf(to as Vec3, start.way)) {
      const way = wayBetween(start, end, { pipe, radius, around });
      if (typeof way === "string") problems.add(way);
      else if (!best || way.price < best.price) best = { ...way, ports: [start, end].map((p) => (isPort(p) ? p : undefined)) };
    }
  if (!best) {
    if (problems.has("too steep")) throw new Error(`The way from ${names} is too steep for a ${line}. Move them apart${pipe ? "" : ", or put a Lift between them"}.`);
    if (problems.has("too long")) throw new Error(`The way from ${names} is too long for a ${line}. It has ${LONGEST} m at most, so build it in parts.`);
    throw new Error(`There is no room for a ${line} from ${names}. Move them apart.`);
  }
  return { points: best.points, ends: endsAt(best.ports, pipe) };
}
/** The openings of a belt, a lift or a pipe, which are its two ends. */
const lineEnds = (building: Building, pipe: boolean, places: { at: Vec3; way: Vec3 }[]): BuildingPort[] =>
  places.map(({ at, way }, i) => ({
    building,
    name: (pipe ? PIPELINE : CONVEYOR) + i,
    ...(!pipe && { out: i === 1 }),
    pipe,
    at: placed(building, at),
    way: turned(building.rotation, way),
    items: [],
  }));
const unit = (v: Vec3, by = 1) => v.map((n) => (n * by) / length(v)) as Vec3;

/** A building that follows a list of points, such as a belt. It has a round corner at each point between its ends, and the same curve as in the game. */
export abstract class Line extends Building {
  /** The points of the curve, relative to its start. */
  declare path: Vec3[];
  /** The same with only the points that the game saves. */
  declare spline?: BuildingData["spline"];

  constructor(type: BuildingType | (string & {}), points: Vec3[], { radius, ...options }: LineOptions = {}) {
    if (points.length < 2) throw new Error(`${kindOf(type).name} needs two points or more.`);
    const spline = roundedSpline(
      points.map((p) => minus(p, points[0])),
      radius,
    );
    super(type, { ...options, at: points[0] });
    this.set({ spline, path: curve(spline) });
  }
  /** Its two ends, each with the direction in which the line would go on. */
  protected get tips() {
    const { path, spline } = this,
      from = spline?.[0].leave ?? unit(minus(path[1], path[0])),
      to = spline?.at(-1)!.arrive ?? unit(minus(path.at(-1)!, path.at(-2)!));
    return [
      { at: path[0], way: unit(from, -1) },
      { at: path.at(-1)!, way: unit(to) },
    ];
  }
}

/** What the constructor of a belt or a pipe got: two ends, or the points. */
type LineArguments = [from: LineEnd, to: LineEnd, options?: MarkedLineOptions] | [points: (Vec3 | BuildingPort)[], options?: MarkedLineOptions];
const arePoints = (args: LineArguments): args is Extract<LineArguments, [unknown[], MarkedLineOptions?]> => Array.isArray(args[0]) && !isPlace(args[0]);
function lineOf(args: LineArguments, pipe: boolean) {
  if (!arePoints(args)) {
    const [from, to, options = {}] = args as [LineEnd, LineEnd, MarkedLineOptions?],
      { points, ends } = between(from, to, pipe, options.radius);
    return { points, options: { ends, ...options } };
  }
  const [all, options = {}] = args,
    ports = all.map((p, i) => {
      if (isPlace(p)) return;
      if (i && i < all.length - 1) throw new Error(`A ${nameOf(pipe)} can join a building only at its two ends.`);
      return checkPort(p, pipe, !i);
    });
  return { points: all.map((p) => (isPlace(p) ? p : p.at)), options: { ends: endsAt([ports[0], ports.at(-1)], pipe), ...options } };
}

/**
 * A Conveyor Belt from one end to another, such as `new Belt(smelter.outputs[0], constructor.inputs[0])`. Each end is an opening, a building or a place. The
 * belt finds its own path, with turns of 90° as in the game. To control the path, pass a list of points in the direction of the items. The first and the last
 * point can also be openings. A place is the point where a belt connects, 1 m above its floor.
 */
export class Belt extends Line {
  /** The most items that each mark carries in a minute, from Mk.1. */
  static readonly speeds: readonly number[] = BELTS;
  /** The lowest mark that carries this much in a minute, or 0 if none does. */
  static markFor(perMinute: number): number {
    return markFor(perMinute);
  }
  /** The material of each mark, which has a color of its own. */
  static materialFor(mark: number): THREE.MeshLambertMaterial {
    return beltMaterial(mark);
  }

  constructor(from: LineEnd, to: LineEnd, options?: MarkedLineOptions);
  constructor(points: (Vec3 | BuildingPort)[], options?: MarkedLineOptions);
  constructor(...args: LineArguments) {
    const {
      points,
      options: { mark = 1, ...options },
    } = lineOf(args, false);
    checkMark("Conveyor Belt", mark, BELTS);
    if (points.some((p, i) => i && p[1] !== points[i - 1][1] && p[0] === points[i - 1][0] && p[2] === points[i - 1][2]))
      throw new Error("A Conveyor Belt can't go straight up or down. Make that part with new Lift.");
    super(`ConveyorBeltMk${mark}`, points, options);
  }
  override get ports(): BuildingPort[] {
    return lineEnds(this, false, this.tips);
  }
  /** Its Mk. Set it to build a faster one in the same place. In a factory, use withMarks. */
  get mark(): number {
    return markOf(this);
  }
  set mark(mark: number) {
    setMark(this, "Conveyor Belt", mark, BELTS);
  }
  /** The most items that it carries in a minute. */
  get speed(): number {
    return BELTS[this.mark - 1];
  }
}

export interface LiftOptions extends PlaceOptions, Pick<BuildingData, "holes"> {
  /** How far it brings the items up. Less than 0 is down. In the game, it is at least 4 m. */
  height: number;
  /** The quarter turns of its end, as its start sees it. Without them, both open to the same side. */
  endTurns?: number;
  /** The Mk. of it. */
  mark?: number;
}
/** A Conveyor Lift. `at` is the place where the items come in. If you do not turn the lift, it opens toward +x. */
export class Lift extends Building {
  /** The most items that each mark carries in a minute, from Mk.1. */
  static readonly speeds: readonly number[] = BELTS;
  /** The lowest mark that carries this much in a minute, or 0 if none does. */
  static markFor(perMinute: number): number {
    return markFor(perMinute);
  }
  /** The material of each mark, which has a color of its own. */
  static materialFor(mark: number): THREE.MeshLambertMaterial {
    return beltMaterial(mark);
  }

  /** Its end, relative to its start. */
  declare top: Vec3;
  /** How its end is turned. */
  declare topTurn?: Quat;
  /** The ids of the floor holes that it goes through. */
  declare holes?: BuildingData["holes"];

  constructor({ height, endTurns = 0, mark = 1, ends = openEnds(CONVEYOR, false), holes, ...options }: LiftOptions) {
    checkMark("Conveyor Lift", mark, BELTS);
    super(`ConveyorLiftMk${mark}`, { ...options, ends });
    this.set({ holes, top: [0, height, 0], topTurn: endTurns ? quarter(endTurns) : undefined });
  }
  override get ports(): BuildingPort[] {
    const open: Vec3 = [1, 0, 0];
    return lineEnds(this, false, [
      { at: [0, 0, 0], way: open },
      { at: this.top, way: turned(this.topTurn ?? [0, 0, 0, 1], open) },
    ]);
  }
  /** Its Mk. Set it to build a faster one in the same place. In a factory, use withMarks. */
  get mark(): number {
    return markOf(this);
  }
  set mark(mark: number) {
    setMark(this, "Conveyor Lift", mark, BELTS);
  }
  /** The most items that it carries in a minute. */
  get speed(): number {
    return BELTS[this.mark - 1];
  }
}

/**
 * A Pipeline from one end to another, or through a list of points. It finds its path as a `Belt` does, but it can also go straight up. To split a pipeline or
 * to turn it at a right angle, place a `PipelineJunction_Cross` between two pipes.
 */
export class Pipe extends Line {
  /** The most m³ that each mark carries in a minute, from Mk.1. */
  static readonly speeds: readonly number[] = PIPES;
  /** The lowest mark that carries this much in a minute, or 0 if none does. */
  static markFor(perMinute: number): number {
    return markFor(perMinute, true);
  }
  /** The material of each mark, which has a color of its own. */
  static materialFor(mark: number): THREE.MeshLambertMaterial {
    return pipeMaterial(mark);
  }

  constructor(from: LineEnd, to: LineEnd, options?: MarkedLineOptions);
  constructor(points: (Vec3 | BuildingPort)[], options?: MarkedLineOptions);
  constructor(...args: LineArguments) {
    const {
      points,
      options: { mark = 1, ...options },
    } = lineOf(args, true);
    checkMark("Pipeline", mark, PIPES);
    super(mark > 1 ? `PipelineMK${mark}` : "Pipeline", points, options);
  }
  override get ports(): BuildingPort[] {
    return lineEnds(this, true, this.tips);
  }
  /** Its Mk. Set it to build a faster one in the same place. In a factory, use withMarks. */
  get mark(): number {
    return markOf(this);
  }
  set mark(mark: number) {
    setMark(this, "Pipeline", mark, PIPES);
  }
  /** The most m³ that go through it in a minute. */
  get speed(): number {
    return PIPES[this.mark - 1];
  }
}

/** A Hypertube through a list of points. Its entrances and branches are buildings of their own, such as `PipeHyperStart`. */
export class Hypertube extends Line {
  constructor(points: Vec3[], options: LineOptions = {}) {
    super("PipeHyper", points, options);
  }
}
/** A Railway through a list of points. */
export class Railway extends Line {
  constructor(points: Vec3[], options: LineOptions = {}) {
    super("RailroadTrack", points, options);
  }
}

/** Where a power line can join a building. If nobody measured that, it is its top. */
const plugsOf = (b: Building): Vec3[] => (b.powerConnectors.length ? b.powerConnectors : [b.tip]);
/**
 * A Power Line between two buildings. Pass the buildings, or their ids in a `Factory`. If you pass buildings, the line uses the two connectors that are
 * nearest to each other. A line can also hang between two places, but only in a model. In a factory, a power line must connect buildings.
 */
export class PowerLine extends Building {
  /** The ids of the two buildings that it joins. */
  declare wire?: BuildingData["wire"];
  /** Its two ends. */
  declare line?: BuildingData["line"];

  constructor(from: Building | string | Vec3, to: Building | string | Vec3, { line, ...options }: Pick<BuildingData, "line"> & { id?: string } = {}) {
    const idOf = (end: Building | string | Vec3) => (end instanceof Building ? end.id : typeof end === "string" ? end : undefined),
      placesOf = (end: Building | string | Vec3) => (end instanceof Building ? plugsOf(end) : typeof end === "string" ? [] : [end]),
      ids = [idOf(from), idOf(to)],
      [nearest] = placesOf(from)
        .flatMap((a) => placesOf(to).map((b): [Vec3, Vec3] => [a, b]))
        .sort((p, q) => distance(...p) - distance(...q));
    super("PowerLine", options);
    this.set({ line: line ?? nearest, wire: ids.every((id) => id !== undefined) ? (ids as [string, string]) : undefined });
  }
  /** The curve that it hangs in, if its two places are known. */
  get curve(): THREE.QuadraticBezierCurve3 | undefined {
    return this.line && wireCurve({ from: this.line[0], to: this.line[1] });
  }
}

export interface SignOptions extends Omit<PlaceOptions, "ends"> {
  /** The size, as in its class in the game: Large is 8 × 4 m (width × height). */
  size?: SignSize;
  /** What it says in a model. A blueprint file does not get it yet. */
  text?: string;
}
/** A sign. Its place is its middle. If you do not turn the sign, its front points toward +z. */
export class Sign extends Building {
  declare text?: string;

  constructor({ size = "Medium", text, ...options }: SignOptions = {}) {
    super(`StandaloneWidgetSign_${size}`, options);
    this.set({ text });
  }
}

export interface BeamOptions extends Pick<PlaceOptions, "id" | "paint"> {
  /** Which beam it is, by its class in the game. */
  type?: "Beam" | "Beam_Painted" | "Beam_H" | "Beam_Concrete" | "Beam_Shelf" | "Beam_Cable" | "Beam_Cable_Cluster";
}
/** A beam from one place to another. */
export class Beam extends Building {
  constructor(from: Vec3, to: Vec3, { type = "Beam", ...options }: BeamOptions = {}) {
    const [x, y, z] = to.map((v, i) => v - from[i]),
      length = Math.hypot(x, y, z);
    if (!length) throw new Error("A beam needs two different places.");
    // A beam goes along its x. It turns around the vertical axis first, thus its sides stay upright.
    const { x: a, y: b, z: c, w } = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.atan2(-z, x), Math.asin(y / length), "YZX"));
    super(type, { ...options, at: from, rotation: [a, b, c, w] });
    this.set({ length });
  }
  /** Its length is from one end to the other. */
  override get size(): Size {
    const { width: length, length: width, height } = super.size;
    return { width, length, height };
  }
}

/** The three outputs of a splitter, or the three inputs of a merger. Left and right are as you see them when you look in the direction of the items. */
export interface Sides<T> {
  center?: T;
  left?: T;
  right?: T;
}
/** The setting of a splitter output: a setting of the game, or an `Item` to let through. `undefined` is Any Undefined: all items without a rule on another output. */
export type SplitterFilter = "any" | "none" | "undefined" | "overflow" | Item;
export type MergerPriority = "low" | "medium" | "high";
const PRIORITIES: MergerPriority[] = ["low", "medium", "high"];
/** The connections of the sides in the game, from Output1 to Output3 and from Input1 to Input3. */
const SIDES = ["center", "right", "left"] as const;

const outputOf = (side: (typeof SIDES)[number]) => `Output${SIDES.indexOf(side) + 1}` as OutputRule["output"];
const rulesOf = (sides: Sides<SplitterFilter[]>): OutputRule[] =>
  SIDES.flatMap((side) =>
    (sides[side] ?? []).map((filter) => {
      const output = outputOf(side);
      if (filter instanceof Item) {
        if (!isItem(filter.key)) throw new Error(`The game has no item ${filter.name}.`);
        return { output, rule: "item", item: filter.key };
      }
      if (!["any", "none", "undefined", "overflow"].includes(filter)) throw new Error(`A splitter has no setting ${filter}. It takes any, none, undefined, overflow, or an Item.`);
      return { output, rule: filter };
    }),
  );
/** The settings of one side. */
const filtersOf = (b: BuildingData, side: (typeof SIDES)[number]): SplitterFilter[] =>
  rulesAt(b, outputOf(side)).map(({ rule, item }) => (rule === "item" ? Item.of(item!) : rule));
function setFilters(splitter: Building, side: (typeof SIDES)[number], filters: SplitterFilter[]) {
  checkFree(splitter);
  const [center, right, left] = SIDES.map((own) => (own === side ? filters : filtersOf(splitter, own)));
  Object.assign(splitter, { rules: rulesOf({ center, left, right }) });
}

/** The options of a splitter or a merger. Its place is its middle, where the belts meet. If you do not turn it, items move toward +x. */
export type SplitterOptions = PlaceOptions;

/** A Conveyor Splitter: one input and three outputs. */
export class Splitter extends Building {
  constructor(options: SplitterOptions = {}) {
    super("ConveyorAttachmentSplitter", options);
  }
}
/** A Smart Splitter, with one setting for each output. By default, all items go through the center output, and none go to the sides. */
export class SmartSplitter extends Building {
  constructor({ center = "any", left, right, ...options }: SplitterOptions & Sides<SplitterFilter> = {}) {
    const list = (filter?: SplitterFilter) => filter && [filter];
    super("ConveyorAttachmentSplitterSmart", options);
    this.set({ rules: rulesOf({ center: list(center), left: list(left), right: list(right) }) });
  }
  /** The setting of its center. */
  get center(): SplitterFilter {
    return filtersOf(this, "center")[0];
  }
  set center(filter: SplitterFilter) {
    setFilters(this, "center", [filter]);
  }
  /** The setting of its left output. */
  get left(): SplitterFilter {
    return filtersOf(this, "left")[0];
  }
  set left(filter: SplitterFilter) {
    setFilters(this, "left", [filter]);
  }
  /** The setting of its right output. */
  get right(): SplitterFilter {
    return filtersOf(this, "right")[0];
  }
  set right(filter: SplitterFilter) {
    setFilters(this, "right", [filter]);
  }
}
/** A Programmable Splitter, with one or more settings for each output. By default, all items go through the center output, and none go to the sides. */
export class ProgrammableSplitter extends Building {
  constructor({ center = ["any"], left, right, ...options }: SplitterOptions & Sides<SplitterFilter[]> = {}) {
    super("ConveyorAttachmentSplitterProgrammable", options);
    this.set({ rules: rulesOf({ center, left, right }) });
  }
  /** The settings of its center. */
  get center(): SplitterFilter[] {
    return filtersOf(this, "center");
  }
  set center(filters: SplitterFilter[]) {
    setFilters(this, "center", filters);
  }
  /** The settings of its left output. */
  get left(): SplitterFilter[] {
    return filtersOf(this, "left");
  }
  set left(filters: SplitterFilter[]) {
    setFilters(this, "left", filters);
  }
  /** The settings of its right output. */
  get right(): SplitterFilter[] {
    return filtersOf(this, "right");
  }
  set right(filters: SplitterFilter[]) {
    setFilters(this, "right", filters);
  }
}
/** A Conveyor Merger: three inputs and one output. */
export class Merger extends Building {
  constructor(options: SplitterOptions = {}) {
    super("ConveyorAttachmentMerger", options);
  }
}
/** A Priority Merger, with a priority for each input. By default, each input has a low priority. */
export class PriorityMerger extends Building {
  constructor({ center = "low", left = "low", right = "low", ...options }: SplitterOptions & Sides<MergerPriority> = {}) {
    super("ConveyorAttachmentMergerPriority", options);
    this.set({ priorities: [center, right, left].map((priority) => PRIORITIES.indexOf(priority)) });
  }
  private priorityOf(side: (typeof SIDES)[number]): MergerPriority {
    const { priorities }: BuildingData = this;
    return PRIORITIES[priorities?.[SIDES.indexOf(side)] ?? 0];
  }
  private prioritize(side: (typeof SIDES)[number], priority: MergerPriority) {
    checkFree(this);
    this.set({ priorities: SIDES.map((own) => PRIORITIES.indexOf(own === side ? priority : this.priorityOf(own))) });
  }
  /** The priority of its center. */
  get center(): MergerPriority {
    return this.priorityOf("center");
  }
  set center(priority: MergerPriority) {
    this.prioritize("center", priority);
  }
  /** The priority of its left input. */
  get left(): MergerPriority {
    return this.priorityOf("left");
  }
  set left(priority: MergerPriority) {
    this.prioritize("left", priority);
  }
  /** The priority of its right input. */
  get right(): MergerPriority {
    return this.priorityOf("right");
  }
  set right(priority: MergerPriority) {
    this.prioritize("right", priority);
  }
}

/** The classes for one kind of building, by the names that a person writes. */
const CLASSES = {
  Machine,
  Generator,
  Extractor,
  Belt,
  Lift,
  Pipe,
  Hypertube,
  Railway,
  PowerLine,
  Splitter,
  SmartSplitter,
  ProgrammableSplitter,
  Merger,
  PriorityMerger,
  Sign,
  Beam,
} satisfies Record<string, { prototype: Building }>;
/** The types of these classes. The machines are not here, because the recipes tell them. */
const TYPES: [types: RegExp, name: keyof typeof CLASSES][] = [
  [/^ConveyorBeltMk\d$/, "Belt"],
  [/^ConveyorLiftMk\d$/, "Lift"],
  [/^Pipeline(MK\d)?(_NoIndicator)?$/, "Pipe"],
  [/^PipeHyper$/, "Hypertube"],
  [/^RailroadTrack(Integrated)?$/, "Railway"],
  [/^PowerLine$/, "PowerLine"],
  [/^ConveyorAttachmentSplitter$/, "Splitter"],
  [/^ConveyorAttachmentSplitterSmart$/, "SmartSplitter"],
  [/^ConveyorAttachmentSplitterProgrammable$/, "ProgrammableSplitter"],
  [/^ConveyorAttachmentMerger$/, "Merger"],
  [/^ConveyorAttachmentMergerPriority$/, "PriorityMerger"],
  [/^StandaloneWidgetSign_/, "Sign"],
  [/^Beam(_Painted|_H|_Concrete|_Shelf|_Cable|_Cable_Cluster)?$/, "Beam"],
];
