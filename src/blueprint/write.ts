// Writes the files that the game reads for a blueprint. It is the other direction of read.ts, and it runs in the browser too.
// data/saved.json says what the game saves for each type of building. tools/saved.mjs measures that in blueprints from the game.
import {
  BlueprintHeader,
  BlueprintReader,
  BlueprintWriter,
  HierarchyVersion,
  Parser,
  SaveComponent,
  SaveEntity,
  StructProperty,
  type FPropertyTagNode,
  type ObjectReference,
} from "./parser.js";
import type { SplitterRule, Vec3 } from "../model/index.js";
import { keyOfRecipe } from "../plan/joined.js";
import { RECIPES, isFluid, shardsFor } from "../plan/recipes.js";
import { LADDER_STEP } from "./catalog.js";
import icons from "./data/icons.json" with { type: "json" };
import data from "./data/saved.json" with { type: "json" };
import { jointsOf } from "./power.js";
import { BlueprintError, building, curve, placed, type Blueprint, type BuildingData, type End, type OutputRule, type Quat, type SplinePoint } from "./read.js";
import { nameOf } from "./names.js";
import { pathOf } from "./properties.js";

/** A value in the short form of data/saved.json. In a reference, $ is the building itself. */
type Short = { ref: string } | { refs: string[] } | { float: number } | { int: number } | { enums: string[] };
/** An object that the game saves for a part of a building, such as an end of a belt or an inventory. */
interface Part {
  class: string;
  flags: number;
  slots?: number[];
  feet?: number;
  power?: number;
}
interface Saved {
  path: string;
  recipe: string;
  cost?: [item: string, count: number][];
  special?: "ConveyorSpecialProperties" | "PowerLineSpecialProperties";
  props?: Record<string, Short>;
  parts?: Record<string, Part>;
  ends?: Record<string, [at: Vec3, way: Vec3]>;
}
const { recipes, items, buildings } = data as unknown as { recipes: Record<string, string>; items: Record<string, string>; buildings: Record<string, Saved> };

const isPowerPart = ({ class: c }: Part) => c.endsWith(".FGPowerConnectionComponent");

/** The number of the icon of an item or a building, by its class, such as Desc_IronPlate or Build_StreetLight. It is for `icon` of a blueprint. */
export const iconOf = (type: string): number | undefined => (icons as Record<string, number>)[type];

/** Whether this package knows how the game saves this type of building. */
export const canWrite = (type: string): boolean => type in buildings;

/**
 * The paint that the game gives a new building. A save shows it: concrete has its own, and so do the floors, ramps and roofs of FICSIT, and
 * what belongs to pipes. All else has the usual orange, also the barriers.
 */
export function usualPaint(type: string): string {
  if (/Barrier/.test(type)) return "Slot0";
  if (/Concrete|Asphalt|Polished/.test(type)) return "Concrete";
  if (/^(Pipeline|PipeHyperSupport|HyperPoleStackable|Valve|FoundationPassthrough_Pipe)/.test(type)) return "Slot17";
  if (/^(Foundation(?!Passthrough)|Flat_Frame|Ramp|InvertedRamp|QuarterPipe|Stair_Ficsit|Roof_Window)/.test(type)) return "Slot16";
  return "Slot0";
}

const M = 100; // The game counts in centimeters, and its z is up.
const point = ([x, y, z]: Vec3) => ({ x: x * M, y: z * M, z: y * M }),
  turn = ([x, y, z, w]: Quat) => ({ x: -x, y: -z, z: -y, w }),
  minus = (a: Vec3, b: Vec3) => a.map((v, i) => v - b[i]) as Vec3,
  LEVEL = "Persistent_Level",
  PREFIX = `${LEVEL}:PersistentLevel.`,
  /** The full name of a class, from its file. */
  full = (file: string) => `${file}.${file.slice(file.lastIndexOf("/") + 1)}_C`,
  toClass = (pathName: string): ObjectReference => ({ levelName: "", pathName }),
  toObject = (pathName: string): ObjectReference => ({ levelName: LEVEL, pathName }),
  owner = (path: string) => path.slice(0, path.lastIndexOf(".")),
  last = (path: string) => path.slice(path.lastIndexOf(".") + 1);

/** If the game has an item with this class, such as Desc_IronPlate. */
export const isItem = (item: string) => item in items;
const itemPath = (item: string) => {
  if (!items[item]) throw new BlueprintError(`This page does not know where the game has the item ${nameOf(item)}.`);
  return full(items[item]);
};

type Property = { type: string; name: string; propertyTagType: FPropertyTagNode; [more: string]: unknown };
type Unnamed = Omit<Property, "name">;

/** The form of the values in a file. It is a little different for each version of the game. */
class Values {
  /** From version 1.2, each type has the name of its module too. */
  private readonly modules: boolean;
  constructor(private readonly header: BlueprintHeader) {
    this.modules = header.objectVersionData !== undefined;
  }

  private node(name: string, ...children: FPropertyTagNode[]): FPropertyTagNode {
    return { name, children };
  }
  private typeNode(name: string, module: string) {
    return this.node(name, ...(this.modules ? [this.node(`/Script/${module}`)] : []));
  }

  float = (value: number): Unnamed => ({ type: "FloatProperty", propertyTagType: this.node("FloatProperty"), value });
  text = (value: string): Unnamed => ({ type: "StrProperty", propertyTagType: this.node("StrProperty"), value });
  int = (value: number): Unnamed => ({ type: "IntProperty", propertyTagType: this.node("IntProperty"), value });
  byte = (value: number): Unnamed => ({ type: "ByteProperty", propertyTagType: this.node("ByteProperty"), value: { type: "None", value } });
  bool = (value: boolean): Unnamed => ({ type: "BoolProperty", propertyTagType: this.node("BoolProperty"), value });
  ref = (value: ObjectReference): Unnamed => ({ type: "ObjectProperty", propertyTagType: this.node("ObjectProperty"), value });
  refs = (values: ObjectReference[]): Unnamed => ({ type: "ArrayProperty", propertyTagType: this.node("ArrayProperty", this.node("ObjectProperty")), values });
  ints = (values: number[]): Unnamed => ({ type: "ArrayProperty", propertyTagType: this.node("ArrayProperty", this.node("IntProperty")), values });
  enums = (values: string[]): Unnamed => ({
    type: "ArrayProperty",
    propertyTagType: this.node(
      "ArrayProperty",
      this.modules ? this.node("EnumProperty", this.typeNode(values[0].split("::")[0], "FactoryGame"), this.node("ByteProperty")) : this.node("EnumProperty"),
    ),
    values,
  });

  /** A structure with a form of its own in the file, such as a point. index is its place, if a property has more than one. */
  native(name: string, value: object, module = "CoreUObject", index = 0): Unnamed {
    return {
      type: "StructProperty",
      propertyTagType: this.node("StructProperty", this.typeNode(name, module)),
      ...(this.modules && { flags: index ? 9 : 8 }),
      ...(index && { index }),
      value,
    };
  }
  vector = (p: Vec3, index = 0): Unnamed => this.native("Vector", point(p), "CoreUObject", index);

  /** A structure that has a list of properties. */
  struct(name: string, properties: object, module = "FactoryGame"): Unnamed {
    return { type: "StructProperty", propertyTagType: this.node("StructProperty", this.typeNode(name, module)), value: { type: name, properties } };
  }

  structs(propertyName: string, name: string, list: object[], module = "FactoryGame"): Unnamed {
    const inner = this.node("StructProperty", this.typeNode(name, module)),
      values = list.map((properties) => ({ type: name, properties })),
      property = { type: "ArrayProperty", propertyTagType: this.node("ArrayProperty", inner), values };
    if (this.modules) return property;
    // Before version 1.2, the list also says how many bytes its values have.
    const writer = new BlueprintWriter();
    writer.context.saveVersion = HierarchyVersion.CreateOnHeader(this.header.saveVersion);
    for (const v of values) StructProperty.SerializeValue(writer, name, v as Parameters<typeof StructProperty.SerializeValue>[2]);
    const structTag = {
      propertyName,
      binarySize: writer.getBufferPosition(),
      propertyTagType: inner,
      propertyType: "StructProperty",
      index: 0,
      subtype: name,
      structGuid: [0, 0, 0, 0],
    };
    return { ...property, structTag };
  }

  /** Each property has its name in it too. */
  named(properties: Record<string, Unnamed | undefined>): SaveEntity["properties"] {
    return Object.fromEntries(Object.entries(properties).flatMap(([name, p]) => (p ? [[name, { ...p, name }]] : []))) as unknown as SaveEntity["properties"];
  }

  short(v: Short, id: string): Unnamed {
    const ref = (path: string) => (path.startsWith("$") ? toObject(id + path.slice(1)) : toClass(path));
    return "ref" in v ? this.ref(ref(v.ref)) : "refs" in v ? this.refs(v.refs.map(ref)) : "float" in v ? this.float(v.float) : "int" in v ? this.int(v.int) : this.enums(v.enums);
  }
}

/** What a machine saves about its recipe and its speed. */
const RUNNING = ["mCurrentRecipe", "mCurrentPotential", "mPendingPotential", "mCurrentProductionBoost", "mPendingProductionBoost", "mCurrentManufacturingProgress"];

const FLUID_ROOM = 50000, // An inventory has room for 50 m³ of a fluid, and the game counts in liters.
  ANY_ITEM = "/Script/FactoryGame.FGItemDescriptor",
  SHARD = "Desc_CrystalShard",
  SLOOP = "Desc_WAT1",
  SLOOP_SLOT = 3;

/** What is in the slots for shards and Somersloops. The game takes the clock speed back if a machine does not have them. */
function boosters({ clock = 1, boost = 1 }: BuildingData, slots: number[]): [item: string, count: number][] {
  const shards = shardsFor(clock),
    somersloops = Math.round((boost - 1) * (slots[SLOOP_SLOT] ?? 0));
  return slots.map((_, i) => (i < shards ? [SHARD, 1] : i === SLOOP_SLOT && somersloops > 0 ? [SLOOP, somersloops] : ["", 0]));
}

function inventory(v: Values, b: BuildingData, part: string, slots: number[]) {
  const stacks: [item: string, count: number][] = part === "InventoryPotential" ? boosters(b, slots) : slots.map(() => ["", 0]),
    recipe = RECIPES[keyOfRecipe(b) ?? ""],
    list = part === "InputInventory" ? recipe?.in : part === "OutputInventory" ? recipe?.out : undefined;
  return v.named({
    mInventoryStacks: v.structs(
      "mInventoryStacks",
      "InventoryStack",
      stacks.map(([item, count]) =>
        v.named({
          Item: v.native("InventoryItem", { itemReference: toClass(item && itemPath(item)), itemState: { hasValidStruct: false } }, "FactoryGame"),
          NumItems: v.int(count),
        }),
      ),
    ),
    // A slot for a fluid has its own size. The slots after those of the recipe, and an item without a known path, get the general one.
    mArbitrarySlotSizes: v.ints(list ? slots.map((_, i) => (list[i] && isFluid(list[i][0]) ? FLUID_ROOM : 0)) : slots),
    mAllowedItemDescriptors: v.refs(slots.map((_, i) => toClass(list ? (list[i] && items[list[i][0]] ? itemPath(list[i][0]) : ANY_ITEM) : ""))),
  });
}

/** The points of a belt or a pipe that has only a path: straight lines between them. */
function straight(path: Vec3[]): SplinePoint[] {
  const ways = path.slice(1).map((p, i) => minus(p, path[i]));
  return path.map((at, i) => ({ at, arrive: ways[i - 1] ?? ways[0], leave: ways[i] ?? ways[i - 1] }));
}

/** A quarter of a circle with a radius of 1 m: how long the directions at its two ends are in a curve of the game. */
const QUARTER = 1.657;

/** The curve of a belt along straight lines, with a round corner at each point between its ends. In the game, the smallest radius is 2 m. */
export function roundedSpline(corners: Vec3[], radius = 2): SplinePoint[] {
  const times = (v: Vec3, k: number) => v.map((n) => n * k) as Vec3,
    unit = (v: Vec3) => times(v, 1 / length(v)),
    spline: SplinePoint[] = [{ at: corners[0], arrive: [0, 0, 0], leave: [0, 0, 0] }],
    straightTo = (at: Vec3) => {
      const before = spline.at(-1)!,
        way = minus(at, before.at);
      if (length(way) < 0.01) return;
      before.leave = way;
      if (spline.length === 1) before.arrive = way;
      spline.push({ at, arrive: way, leave: way });
    };
  corners.slice(1, -1).forEach((corner, i) => {
    const before = minus(corner, corners[i]),
      after = minus(corners[i + 2], corner),
      into = unit(before),
      out = unit(after),
      // Two corners share the line between them.
      r = Math.min(radius, length(before) / (i > 0 ? 2 : 1), length(after) / (i < corners.length - 3 ? 2 : 1));
    straightTo(minus(corner, times(into, r)));
    const start = spline.at(-1)!;
    start.leave = times(into, r * QUARTER);
    if (spline.length === 1) start.arrive = start.leave;
    const way = times(out, r * QUARTER);
    spline.push({ at: minus(corner, times(out, -r)), arrive: way, leave: way });
  });
  straightTo(corners.at(-1)!);
  return spline;
}

/** The properties that say how a building is: its curve, its recipe, its paint. */
function look(v: Values, b: BuildingData, { special, recipe }: Saved): Record<string, Unnamed | undefined> {
  const spline = b.spline ?? (b.path && straight(b.path)),
    { clock, boost } = b,
    ladder = b.type === "Ladder";
  const made = keyOfRecipe(b);
  if (made && !recipes[made]) throw new BlueprintError(`This page does not know where the game has the recipe ${nameOf(made)}.`);
  return {
    mSplineData:
      spline &&
      v.structs(
        "mSplineData",
        "SplinePointData",
        spline.map(({ at, arrive, leave }) => v.named({ Location: v.vector(at), ArriveTangent: v.vector(arrive), LeaveTangent: v.vector(leave) })),
        "Engine",
      ),
    mTopTransform: b.top && v.struct("Transform", v.named({ Rotation: b.topTurn && v.native("Quat", turn(b.topTurn)), Translation: v.vector(b.top) }), "CoreUObject"),
    // The length of a beam. Supports have a different name for it.
    [/^Beam/.test(b.type) ? "mLength" : /Passthrough/.test(b.type) ? "mSnappedBuildingThickness" : "mHeight"]:
      b.length !== undefined && !special && !ladder ? v.float(b.length * M) : undefined,
    mNumSegments: b.length !== undefined && ladder ? v.int(Math.round(b.length / LADDER_STEP)) : undefined,
    mCurrentRecipe: made ? v.ref(toClass(full(recipes[made]))) : undefined,
    mPendingPotential: clock !== undefined && clock !== 1 ? v.float(clock) : undefined,
    mPendingProductionBoost: boost !== undefined && boost !== 1 ? v.float(boost) : undefined,
    mSortRules: b.rules && sortRules(v, b.rules),
    // The game says it only for a platform that looks the other way than its station.
    mIsOrientationReversed: b.reversed ? v.bool(true) : undefined,
    mCustomizationData: v.struct(
      "FactoryCustomizationData",
      v.named({
        SwatchDesc: v.ref(toClass(full(`/Game/FactoryGame/Buildable/-Shared/Customization/Swatches/SwatchDesc_${b.paint ?? usualPaint(b.type)}`))),
      }),
    ),
    mBuiltWithRecipe: v.ref(toClass(full(recipe))),
  };
}

/** What the rules of a splitter are in the game. */
const FILTERS: Record<Exclude<SplitterRule, "item">, string> = { any: "Desc_Wildcard", none: "Desc_None", undefined: "Desc_AnyUndefined", overflow: "Desc_Overflow" };

/** The rules of a Smart Splitter or a Programmable Splitter. The game counts its outputs from 0. */
const sortRules = (v: Values, rules: OutputRule[]) =>
  v.structs(
    "mSortRules",
    "SplitterSortRule",
    rules.map(({ output, rule, item = "" }) =>
      v.named({
        ItemClass: v.ref(toClass(rule === "item" ? itemPath(item) : full(`/Game/FactoryGame/Resource/FilteringRules/${FILTERS[rule]}`))),
        OutputIndex: v.int(+output.slice(-1) - 1),
      }),
    ),
  );

/** The ends of the parts of a railway, by the property that names what they join. A signal and a switch are at the ends of tracks. */
const RAILWAY: Record<string, string> = {
  GuardedConnection: "mGuardedConnections",
  ObservedConnection: "mObservedConnections",
  ControlledConnection: "mControlledConnections",
};

/** The two ends of a wire, and the parts of the buildings that it joins. */
interface Wire {
  from: ObjectReference;
  to: ObjectReference;
  line: [Vec3, Vec3];
}

function wireOf(b: BuildingData, byId: Map<string, BuildingData>, idOf: Map<string, string>, savedOf: (b: BuildingData) => Saved): Wire {
  const sides = b.wire!.map((id, i) => {
      const other = byId.get(id);
      if (!other) throw new BlueprintError("A power line goes to a building that is not in the blueprint.");
      const names = Object.entries(savedOf(other).parts ?? {}).flatMap(([name, p]) => (isPowerPart(p) ? [name] : []));
      if (!names.length) throw new BlueprintError(`A power line can't join ${nameOf(other.type)}.`);
      return { part: toObject(`${idOf.get(id)}.${names[0]}`), at: b.line?.[i] ?? plugOf(other) };
    }),
    [from, to] = sides;
  return { from: from.part, to: to.part, line: [from.at, to.at] };
}

const length = (v: Vec3) => Math.hypot(...v);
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
  if (b.type === "PowerLine" && b.line) return Math.max(1, Math.ceil(length(minus(b.line[1], b.line[0])) / WIRE_PIECE));
  // The game counts the length of the curve. path can be only the points of it.
  const line = b.spline ? curve(b.spline) : b.path,
    path = line?.reduce((sum, p, i, all) => sum + (i ? length(minus(p, all[i - 1])) : 0), 0) ?? (b.top && length(b.top));
  return path === undefined ? 1 : Math.max(1, Math.round(path / PIECE(b.type)));
}

/** What buildings cost: the class of each item, such as Desc_IronPlate, and how many. */
export type Cost = [item: string, count: number][];
/** Add up costs. */
export function sumCosts(costs: Cost[]): Cost {
  const sum = new Map<string, number>();
  for (const [item, n] of costs.flat()) sum.set(item, (sum.get(item) ?? 0) + n);
  return [...sum];
}
/** The same, with the most of an item first, for a person. */
export const sortedCost = (cost: Cost): Cost => cost.toSorted((a, b) => b[1] - a[1]);
/** What one building costs, with what is in its slots. It is undefined if nobody measured this type. */
export function costOf(b: BuildingData, saved: Saved | undefined = buildings[b.type]): Cost | undefined {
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
const plugOf = (b: BuildingData) => placed(b, jointsOf(b.type)[0] ?? [0, 0, 0]);

/** All objects of a file that the game saved, by their names, and its header. */
function open(file: ArrayBuffer) {
  const reader = new BlueprintReader(file),
    header = BlueprintHeader.Parse(reader),
    { compressionInfo } = (reader.inflateChunks(), reader);
  return { header, compressionInfo, objects: BlueprintReader.ParseObjects(reader) };
}

// The form of game version 1.1. Version 1.2 reads it too.
const NEW_HEADER = { headerVersion: 2, saveVersion: 52, buildVersion: 463028 },
  COMPRESSION = { chunkHeaderVersion: 572662306, packageFileTag: 2653586369, maxUncompressedChunkContentSize: 131072, compressionAlgorithm: 3 } as const,
  ORANGE = "#fa9549",
  /** A question mark. */
  ICON = 782;

const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  rgb = (hex: string) => [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255));

export interface BlueprintFiles {
  /** The content of the .sbp file: the buildings. */
  sbp: Uint8Array<ArrayBuffer>;
  /** The content of the .sbpcfg file: the description, the icon and its color. */
  sbpcfg: Uint8Array<ArrayBuffer>;
}

/**
 * Write the two files of a blueprint for the game. The ends of the buildings say what is joined, and it is enough if one of the two ends does.
 *
 * If the blueprint comes from a file, give the content of that .sbp file as `original`. Then each building that is still there keeps all that
 * the file says about it, also what this package does not know, such as the rules of a Smart Splitter. Its place, its recipe and its speed can
 * be new ones, and also its type, for example for a faster belt.
 * It throws a BlueprintError for a new building of a type that no measured blueprint had.
 */
export function writeBlueprint(blueprint: Blueprint, original?: ArrayBuffer): BlueprintFiles {
  const source = original && open(original),
    { x = 4, y = 4, z = 4 } = Object.fromEntries(["x", "y", "z"].map((k, i) => [k, blueprint.designer[i]])),
    header: BlueprintHeader = { ...(source?.header ?? { ...NEW_HEADER, itemCosts: [], recipeReferences: [] }), designerDimension: { x, y, z } },
    v = new Values(header),
    before = new Map((source?.objects ?? []).map((o) => [o.instanceName, o])),
    was = new Map([...before].flatMap(([id, o]) => (o instanceof SaveEntity ? [[id, building(o)]] : []))),
    /** The game builds a different building, such as a faster belt in the same place. */
    replaced = (b: BuildingData) => was.has(b.id) && was.get(b.id)!.type !== b.type,
    /** A machine of the file with a new recipe or speed. */
    reset = (b: BuildingData) => {
      const old = was.get(b.id);
      return !!old && (keyOfRecipe(old) !== keyOfRecipe(b) || Math.abs((old.clock ?? 1) - (b.clock ?? 1)) > 1e-6 || (old.boost ?? 1) !== (b.boost ?? 1));
    },
    all = blueprint.buildings,
    byId = new Map(all.map((b) => [b.id, b])),
    unknown = [...new Set(all.filter((b) => (!before.has(b.id) || replaced(b) || reset(b)) && !canWrite(b.type)).map((b) => b.type))];
  if (byId.size < all.length) throw new BlueprintError("Two buildings of the blueprint have the same id.");
  if (unknown.length) throw new BlueprintError(`This page can't write these buildings yet: ${unknown.map(nameOf).join(", ")}.`);
  const savedOf = (b: BuildingData) => buildings[b.type] ?? { path: "", recipe: "" };

  // A name of the game stays. All others get one in the same form.
  let next = 2147480000;
  const idOf = new Map(
    all.map((b) => {
      if (before.has(b.id) && !replaced(b)) return [b.id, b.id];
      let id: string;
      do id = `${PREFIX}Build_${b.type}_C_${next--}`;
      while (before.has(id));
      return [b.id, id];
    }),
  );

  // Both ends of a connection have the name of the other one.
  const joined = new Map<string, string>(),
    nameIn = (b: BuildingData, name: string) => {
      const saved = before.get(b.id),
        names = saved instanceof SaveEntity ? saved.components.map((c) => last(c.pathName)) : Object.keys(savedOf(b).parts ?? {}),
        found = names.find((n) => n.toLowerCase() === name.toLowerCase());
      if (!found) throw new BlueprintError(`${nameOf(b.type)} has no connection with the name ${name}.`);
      return `${idOf.get(b.id)}.${found}`;
    },
    join = (from: string, to: string) => {
      if ((joined.get(from) ?? to) !== to) throw new BlueprintError(`Two belts or pipes join the same end: ${last(owner(from))}.${last(from)}.`);
      joined.set(from, to);
    },
    /** What a railway saves about its ends, by the name of the part or the building that has the property. A track can go on in more than one. */
    railway = new Map<string, Record<string, Unnamed>>(),
    setRail = (of: string, property: string, value: Unnamed) => railway.set(of, { ...railway.get(of), [property]: value }),
    addRail = (of: string, property: string, to: string) => {
      const old = (railway.get(of)?.[property]?.values as ObjectReference[] | undefined) ?? [];
      if (!old.some((r) => r.pathName === to)) setRail(of, property, v.refs([...old, toObject(to)]));
    },
    joinRails = (b: BuildingData, name: string, other: BuildingData, otherName: string) => {
      const to = nameIn(other, otherName);
      if (RAILWAY[name]) return addRail(idOf.get(b.id)!, RAILWAY[name], to);
      const from = nameIn(b, name);
      if (name.startsWith("Track")) {
        addRail(from, "mConnectedComponents", to);
        addRail(to, "mConnectedComponents", from);
      } else if (otherName.startsWith("Track")) {
        // A platform has a track of its own.
        setRail(from, "mRailroadTrackConnection", v.ref(toObject(to)));
        setRail(idOf.get(b.id)!, "mRailroadTrack", v.ref(toObject(idOf.get(other.id)!)));
      } else {
        setRail(from, "mConnectedTo", v.ref(toObject(to)));
        setRail(to, "mConnectedTo", v.ref(toObject(from)));
      }
    };
  for (const b of all)
    for (const { name, to } of b.ends ?? ([] as End[])) {
      const other = to && byId.get(to[0]);
      if (!other) continue;
      if (/^(Track|Platform|Guarded|Observed|Controlled)Connection/.test(name)) {
        joinRails(b, name, other, to[1]);
        continue;
      }
      const [one, two] = [nameIn(b, name), nameIn(other, to[1])];
      join(one, two);
      join(two, one);
    }

  /** What the file calls a building or its part can have a new name now. */
  const renamed = (path: string) => {
      const id = before.has(path) && was.has(path) ? path : owner(path);
      return idOf.has(id) ? idOf.get(id)! + path.slice(id.length) : path;
    },
    /** Follow the new names in all that the file says, and forget the buildings that are not there any more. */
    relink = (value: unknown): void => {
      if (typeof value !== "object" || value === null) return;
      const ref = value as ObjectReference;
      if (typeof ref.pathName === "string") {
        const id = was.has(ref.pathName) ? ref.pathName : owner(ref.pathName);
        if (was.has(id) && !idOf.has(id)) Object.assign(ref, toClass(""));
        else ref.pathName = renamed(ref.pathName);
      } else Object.values(value).forEach(relink);
    };

  /** The lifts that stop in each floor hole: the end of the one below the floor, and of the one above it. */
  const lifts = new Map<string, { below?: ObjectReference; above?: ObjectReference }>();
  for (const b of all)
    b.holes?.forEach((hole, i) => {
      // A lift of the file has its holes already.
      if (!hole || !b.top || (before.has(b.id) && before.has(hole))) return;
      if (!byId.has(hole)) throw new BlueprintError("A lift goes through a floor hole that is not in the blueprint.");
      const side = b.top[1] > 0 === (i === 0) ? "above" : "below",
        at = lifts.get(hole) ?? {};
      if (at[side]) throw new BlueprintError("Two lifts are on the same side of a floor hole.");
      lifts.set(hole, { ...at, [side]: toObject(nameIn(b, `ConveyorAny${i}`)) });
    });
  const throughFloor = (b: BuildingData) => {
    const { below, above } = lifts.get(b.id) ?? {};
    return {
      mSnappedPassthroughs: b.holes && v.refs([0, 1].map((i) => (b.holes![i] ? toObject(idOf.get(b.holes![i])!) : toClass("")))),
      mBottomSnappedConnection: below && v.ref(below),
      mTopSnappedConnection: above && v.ref(above),
    };
  };

  /** The power connections that a Personnel Elevator and its floor stops share inside, by the name of the part. The game saves both directions. */
  const hidden = new Map<string, string[]>();
  for (const b of all)
    for (const stop of b.stops ?? []) {
      const other = byId.get(stop.id);
      if (!other) throw new BlueprintError("A floor stop of an elevator is not in the blueprint.");
      const [one, two] = [nameIn(b, "PowerConnection "), nameIn(other, "PowerInput")];
      hidden.set(one, [...(hidden.get(one) ?? []), two]);
      hidden.set(two, [one]);
    }
  const floors = (b: BuildingData) => ({
    mFloorStopInfos:
      b.stops &&
      v.structs(
        "mFloorStopInfos",
        "ElevatorFloorStopInfo",
        b.stops.map(({ id, name, icon = -1 }) =>
          v.named({
            FloorStop: v.ref(toObject(idOf.get(id)!)),
            FloorName: v.text(name),
            IconID: v.int(icon),
            IconColor: v.native("LinearColor", { r: 1, g: 1, b: 1, a: 1 }),
          }),
        ),
      ),
  });
  const wires = new Map(all.filter((b) => b.wire && !before.has(b.id)).map((b) => [b.id, wireOf(b, byId, idOf, savedOf)])),
    wiresOf = new Map<string, string[]>(),
    hang = (part: string, wire: string) => wiresOf.set(part, [...(wiresOf.get(part) ?? []), wire]);
  for (const b of all) {
    const w = wires.get(b.id),
      old = before.get(b.id)?.specialProperties,
      ends = w ? [w.from, w.to] : old?.type === "PowerLineSpecialProperties" ? [old.source, old.target] : [];
    for (const { pathName } of ends) hang(renamed(pathName), idOf.get(b.id)!);
  }

  const partsBefore = new Map<string, SaveComponent[]>();
  for (const o of before.values()) if (o instanceof SaveComponent) partsBefore.set(o.parentEntityName, [...(partsBefore.get(o.parentEntityName) ?? []), o]);

  const objects: (SaveEntity | SaveComponent)[] = [],
    parts: SaveComponent[] = [],
    /** What a part has from the connections, which can be new for a building of the file too. */
    connections = (id: string, properties: SaveComponent["properties"]) => {
      const { mConnectedComponent: _, mWires: __, ...rest } = properties,
        to = joined.get(id),
        wires = wiresOf.get(id),
        inner = hidden.get(id);
      return {
        ...rest,
        ...v.named({
          mConnectedComponent: to ? v.ref(toObject(to)) : undefined,
          mWires: wires && v.refs(wires.map(toObject)),
          mHiddenConnections: inner && v.refs(inner.map(toObject)),
        }),
      };
    };
  for (const b of all) {
    const id = idOf.get(b.id)!,
      old = before.get(b.id),
      transform = { translation: point(b.position), rotation: turn(b.rotation), scale3d: { x: b.scale[0], y: b.scale[2], z: b.scale[1] } };
    if (old instanceof SaveEntity) {
      old.transform = transform;
      if (replaced(b)) {
        const { path, recipe } = savedOf(b);
        old.instanceName = id;
        old.typePath = full(path);
        Object.assign(old.properties, v.named({ mBuiltWithRecipe: v.ref(toClass(full(recipe))) }));
      }
      if (reset(b)) {
        for (const name of RUNNING) delete old.properties[name];
        const { mCurrentRecipe, mPendingPotential, mPendingProductionBoost } = look(v, b, savedOf(b));
        Object.assign(old.properties, v.named({ mCurrentRecipe, mPendingPotential, mPendingProductionBoost }));
      }
      relink(old.properties);
      relink(old.specialProperties);
      relink(old.components);
      objects.push(old);
      // The parts of some mods are not in the list of the building.
      for (const c of partsBefore.get(b.id) ?? []) {
        const slots = reset(b) && savedOf(b).parts?.[last(c.instanceName)]?.slots;
        if (slots) Object.assign(c.properties, inventory(v, b, last(c.instanceName), slots));
        relink(c.properties);
        c.instanceName = `${id}.${last(c.instanceName)}`;
        c.parentEntityName = id;
        c.properties = connections(c.instanceName, c.properties);
        parts.push(c);
      }
      continue;
    }
    const saved = savedOf(b),
      o = new SaveEntity(full(saved.path), LEVEL, id, "", true),
      wire = wires.get(b.id);
    o.flags = 8;
    o.transform = transform;
    o.parentObject = toObject(`${PREFIX}BuildableSubsystem`);
    o.properties = v.named({ ...Object.fromEntries(Object.entries(saved.props ?? {}).map(([k, p]) => [k, v.short(p, id)])), ...look(v, b, saved) });
    Object.assign(o.properties, v.named({ ...throughFloor(b), ...floors(b), ...railway.get(id) }));
    if (saved.special === "ConveyorSpecialProperties") o.specialProperties = { type: saved.special };
    if (wire) {
      // A wire is at its second end, and it is not turned.
      const { from, to, line } = wire,
        properties = {
          Locations: line.map((p, i) => ({ ...v.vector(p, i), name: "Locations" })),
          CachedRelativeLocations: line.map((p, i) => ({ ...v.vector(minus(p, line[1]), i), name: "CachedRelativeLocations" })),
        };
      o.transform = { translation: point(line[1]), rotation: { x: 0, y: 0, z: 0, w: 1 }, scale3d: { x: 1, y: 1, z: 1 } };
      o.specialProperties = { type: "PowerLineSpecialProperties", source: from, target: to };
      Object.assign(
        o.properties,
        v.named({ mWireInstances: v.structs("mWireInstances", "WireInstance", [properties]), mCachedLength: v.float(length(minus(line[0], line[1])) * M) }),
      );
    }
    for (const [name, part] of Object.entries(saved.parts ?? {})) {
      const c = new SaveComponent(part.class, LEVEL, `${id}.${name}`, id);
      c.flags = part.flags;
      c.trailingData = [0, 0, 0, 0];
      c.properties = connections(c.instanceName, {
        ...(part.slots && inventory(v, b, name, part.slots)),
        ...v.named({
          mTargetConsumption: part.power === undefined ? undefined : v.float(part.power),
          mCachedFeetOffset: part.feet
            ? v.structs(
                "mCachedFeetOffset",
                "FeetOffset",
                Array.from({ length: part.feet }, (_, i) => v.named({ FeetIndex: v.byte(i + 1), OffsetZ: v.float(0) })),
              )
            : undefined,
          ...railway.get(c.instanceName),
        }),
      });
      o.components.push(toObject(c.instanceName));
      parts.push(c);
    }
    objects.push(o);
  }

  // The cost of a file that did not change is in its header.
  const same = source && all.every((b) => before.has(b.id) && !replaced(b) && !reset(b)) && source.objects.filter((o) => o instanceof SaveEntity).length === all.length;
  if (!same) {
    const known = (id: string) => byId.get(id),
      cost = sumCosts(all.map((b) => costOf(hung(b, known), savedOf(b))!));
    header.itemCosts = cost.map(([item, n]) => [toClass(itemPath(item)), n]);
    header.recipeReferences = [...new Set(objects.flatMap((o) => pathOf(o, "mBuiltWithRecipe") ?? []))].map(toClass);
  }

  const [r, g, b] = rgb(blueprint.color ?? ORANGE),
    chunks: Uint8Array[] = [],
    keep = (chunk: Uint8Array) => void chunks.push(chunk),
    { configFileBinary } = Parser.WriteBlueprintFiles(
      {
        name: blueprint.name,
        compressionInfo: source?.compressionInfo ?? COMPRESSION,
        header,
        config: {
          configVersion: 4,
          description: blueprint.description,
          color: { r, g, b, a: 1 },
          iconID: blueprint.icon ?? ICON,
          referencedIconLibrary: "/Game/FactoryGame/-Shared/Blueprint/IconLibrary",
          iconLibraryType: "IconLibrary",
          lastEditedByLegacy: [],
        },
        objects: [...objects, ...parts],
      },
      keep,
      keep,
    ),
    sbp = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
  let at = 0;
  for (const c of chunks) {
    sbp.set(c, at);
    at += c.length;
  }
  return { sbp, sbpcfg: new Uint8Array(configFileBinary) };
}
