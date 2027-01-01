// Reads the files that the game saves for a blueprint. All of it runs in the browser, and no part of the file leaves the page.
import { BlueprintConfig, BlueprintConfigReader, BlueprintHeader, HierarchyVersion, type SaveComponent, type SaveEntity } from "./parser.js";
import { Quaternion, Vector3 } from "three";
import type { SplitterRule, Vec3 } from "../model/index.js";
import { LADDER_STEP } from "./catalog.js";
import type { Purity } from "../plan/recipes.js";
import { nameOf, words } from "./names.js";
import { ObjectReader } from "./objects.js";
import { asPoint, entry, listOf, namesOf, numberOf, pathOf, pointOf, valueOf, type XYZ } from "./properties.js";

export type Quat = [x: number, y: number, z: number, w: number];

/** One building of a blueprint. The sizes are in meters, y is up, and the ground is x and z. */
export interface BuildingData {
  id: string;
  /** The class of the building without Build_ and _C, such as ConstructorMk1. */
  type: string;
  /** The full class in the game's files, such as /Game/FactoryGame/Buildable/Factory/SmelterMk1/Build_SmelterMk1.Build_SmelterMk1_C. */
  classPath?: string;
  /** The mod that has this building, by the name of its folder. A building of the game has none. */
  mod?: string;
  /** What else the file says about a building of a mod: the name of each setting and its value. */
  settings?: [name: string, value: string][];
  position: Vec3;
  rotation: Quat;
  scale: Vec3;
  /** The points of a belt, a pipe, a tube or a railway, from its start to its end. They are relative to the building. */
  path?: Vec3[];
  /** The points of the same line with their directions, as the game saves them. `path` is the curve through them. */
  spline?: SplinePoint[];
  /** The end of a lift, relative to its start. */
  top?: Vec3;
  /** How the end of a lift is turned, relative to its start. Without a turn, both open to the same side. */
  topTurn?: Quat;
  /** The ids of the floor holes at the start and at the end of a lift. A lift stops in the middle of the floor there, and another one goes on. */
  holes?: [start?: string, end?: string];
  /** The length of a support, a beam or a ladder, if the player can change it, or how thick the floor of a floor hole is. */
  length?: number;
  /** The floor stops of a Personnel Elevator. Each one is a building of its own. The game joins their power inside of the elevator. */
  stops?: ElevatorStop[];
  /** The text on a sign in a model. A file has it in a form that this library does not read or write yet. */
  text?: string;
  /** The two buildings that a power line joins. */
  wire?: [from: string, to: string];
  /** The two ends of a wire. */
  line?: [Vec3, Vec3];
  /** The paint that the player chose, such as Concrete or Slot0. Slot0 is the usual orange of the game. */
  paint?: string;
  /** The key of the recipe, which is its class without _C, such as Recipe_IronPlate. A Machine has the Recipe itself. */
  recipe?: string | { readonly key: string };
  /** The key of what a generator burns, such as Desc_Coal. The files of the game do not say it. A Generator has the Item itself. */
  fuel?: string | { readonly key: string };
  /** The key of what a miner or a pump takes from its node, and the purity of the node. The files of the game do not say it. An Extractor has the Item itself. */
  item?: string | { readonly key: string };
  purity?: Purity;
  /** The clock speed: 1 is 100%. */
  clock?: number;
  /** How much more it makes with Somersloops: 2 is the double. */
  boost?: number;
  /** The rules of a Smart Splitter or a Programmable Splitter. A file without them has the usual ones of the game. */
  rules?: OutputRule[];
  /** The priorities of the inputs of a Priority Merger, from Input1 to Input3: 0 is low, 1 is medium and 2 is high. */
  priorities?: number[];
  /** If a train platform looks the other way than the station that it belongs to. */
  reversed?: boolean;
  /**
   * The places where a belt or a pipe can join this building. In a new blueprint, a railway has ends too: TrackConnection0 and 1 of a track join
   * other tracks, and PlatformConnection0 and 1 of a train platform join its own track and the next platform. A signal has a GuardedConnection to
   * the track before it and an ObservedConnection to the one after it, and a switch has a ControlledConnection to the end that parts.
   */
  ends?: End[];
}

/** A floor of a Personnel Elevator. */
export interface ElevatorStop {
  /** The id of the Elevator Floor Stop. */
  id: string;
  /** The name that the player sees in the cabin, and the number of the icon on its button. */
  name: string;
  icon?: number;
}

/** What one output of a splitter lets through. An output can have more than one rule. */
export interface OutputRule {
  output: "Output1" | "Output2" | "Output3";
  rule: SplitterRule;
  /** The class of the item without _C, such as Desc_IronPlate, if the rule is for one item. */
  item?: string;
}

/** A point of a curve: its place, and the directions in which the curve comes in and goes out. */
export interface SplinePoint {
  at: Vec3;
  arrive: Vec3;
  leave: Vec3;
}

export interface End {
  /** The name in the game. Items go through a belt or a lift from ConveyorAny0 to ConveyorAny1. Others have Input or Output in the name. */
  name: string;
  pipe: boolean;
  /** What it joins: the id of the other building, and the name of its end. An end without it is free. */
  to?: [id: string, name: string];
}

export interface Blueprint {
  name: string;
  description: string;
  /** The color of the icon, as #rrggbb. */
  color?: string;
  /** The number of the icon in the game. */
  icon?: number;
  /** The size of the blueprint designer in foundations: along x, along z, and up. */
  designer: Vec3;
  /** What it costs to build: the class of each item, such as Desc_IronPlate, and how many. */
  cost: [item: string, count: number][];
  buildings: BuildingData[];
  /** The build number of the game that saved it. */
  gameBuild: number;
}

/** The file is not a blueprint, or this version can't read it. The message is for the person. */
export class BlueprintError extends Error {}

const M = 100; // The game counts in centimeters.
// The game has z up and a left-handed space. Swapping y and z gives y up and a right-handed space, thus nothing becomes a mirror image.
const point = ({ x, y, z }: XYZ): Vec3 => [x / M, z / M, y / M];
const turn = ({ x, y, z, w }: XYZ & { w: number }): Quat => [-x, -z, -y, w];

const isQuat = (v: unknown): v is XYZ & { w: number } =>
  typeof v === "object" && v !== null && ["x", "y", "z", "w"].every((k) => typeof (v as Record<string, unknown>)[k] === "number");

const className = (path = "") => path.split(".").pop()!.replace(/_C$/, "");

/** The files of the game are in /Game, and its code is in /Script/FactoryGame. Each mod has a folder of its own beside them. */
export const modOf = (path: string) => /^\/(?!Game\/|Script\/FactoryGame\.)(?:Script\/)?([^/.]+)/.exec(path)?.[1];

const SETTINGS = 12;
/** The settings of a building that are a number, a text, yes or no, or the name of something. */
function settingsOf(o: SaveEntity): [string, string][] {
  return namesOf(o)
    .filter((name) => !/^m(BuiltWithRecipe|CustomizationData|CurrentRecipe|SplineData)$/.test(name))
    .flatMap((name): [string, string][] => {
      const v = valueOf(o, name),
        path = pathOf(o, name),
        text = path ? nameOf(className(path)) : typeof v === "boolean" ? (v ? "yes" : "no") : typeof v === "number" ? String(+v.toFixed(3)) : typeof v === "string" ? v : "";
      return text ? [[words(name.replace(/^[mb](?=[A-Z])/, "")), text.slice(0, 80)]] : [];
    })
    .slice(0, SETTINGS);
}

/** The points of a curve of the game. */
export function curve(points: SplinePoint[]): Vec3[] {
  const out: Vec3[] = [];
  points.forEach((b, i) => {
    const a = points[i - 1];
    if (!a) return out.push(b.at);
    const chord = b.at.map((v, k) => v - a.at[k]),
      length = Math.hypot(...chord),
      // A straight part needs no points between its ends.
      bent = [a.leave, b.arrive].some((t) => {
        const n = Math.hypot(...t);
        return n > 1e-4 && length > 1e-4 && t.reduce((s, v, k) => s + v * chord[k], 0) / (n * length) < 0.9999;
      }),
      steps = bent ? Math.max(4, Math.min(24, Math.ceil(length * 2))) : 1;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps,
        [h0, h1, h2, h3] = [2 * t ** 3 - 3 * t ** 2 + 1, t ** 3 - 2 * t ** 2 + t, -2 * t ** 3 + 3 * t ** 2, t ** 3 - t ** 2];
      out.push([0, 1, 2].map((k) => h0 * a.at[k] + h1 * a.leave[k] + h2 * b.at[k] + h3 * b.arrive[k]) as Vec3);
    }
  });
  // Two points at one place give a part without a direction.
  return out.filter((p, i) => !i || Math.hypot(...p.map((v, k) => v - out[i - 1][k])) > 1e-3);
}

const isEntity = (o: SaveEntity | SaveComponent): o is SaveEntity => o.type === "SaveEntity";
/** A file can also have things of the world that a player can't build, such as the resource node of a miner, which can be kilometers away. */
const isBuilding = (o: SaveEntity | SaveComponent): o is SaveEntity => isEntity(o) && (!!modOf(o.typePath) || /^Build_/i.test(className(o.typePath)));
const owner = (path: string) => path.slice(0, path.lastIndexOf("."));

/** The place of a point of a building, such as a connector, in the blueprint. */
export const placed = ({ position, rotation }: Pick<BuildingData, "position" | "rotation">, p: Vec3): Vec3 =>
  new Vector3(...p)
    .applyQuaternion(new Quaternion(...rotation))
    .add(new Vector3(...position))
    .toArray();

const RULES: Record<string, SplitterRule> = { Desc_Wildcard: "any", Desc_None: "none", Desc_AnyUndefined: "undefined", Desc_Overflow: "overflow" };
/** The rules of a splitter. In blueprints of the game, the outputs with a rule other than None are the ones that belts join, and that gives their order. */
function rulesOf(o: SaveEntity): OutputRule[] {
  return listOf(o, "mSortRules").flatMap((r): OutputRule[] => {
    const output = (["Output1", "Output2", "Output3"] as const)[numberOf(r, "OutputIndex") ?? 0],
      name = className(pathOf(r, "ItemClass"));
    if (!output || !name) return [];
    return [Object.hasOwn(RULES, name) ? { output, rule: RULES[name] } : { output, rule: "item", item: name }];
  });
}

/** The floors of a Personnel Elevator. An icon below zero is for none. */
const stopsOf = (o: SaveEntity): ElevatorStop[] =>
  listOf(o, "mFloorStopInfos").flatMap((stop): ElevatorStop[] => {
    const id = pathOf(stop, "FloorStop"),
      name = valueOf(stop, "FloorName"),
      icon = numberOf(stop, "IconID") ?? -1;
    return id ? [{ id, name: typeof name === "string" ? name : "", ...(icon >= 0 && { icon }) }] : [];
  });

/** One building of the file. */
export function building(o: SaveEntity): BuildingData {
  const { translation, rotation, scale3d } = o.transform,
    b: BuildingData = {
      id: o.instanceName,
      type: className(o.typePath).replace(/^Build_/, ""),
      classPath: o.typePath,
      position: point(translation),
      rotation: turn(rotation),
      scale: [scale3d.x, scale3d.z, scale3d.y],
    };
  const mod = modOf(o.typePath);
  if (mod) b.mod = mod;
  const spline = listOf(o, "mSplineData");
  if (spline.length > 1) {
    b.spline = spline.map((p) => ({
      at: point(pointOf(p, "Location")),
      arrive: point(pointOf(p, "ArriveTangent")),
      leave: point(pointOf(p, "LeaveTangent")),
    }));
    b.path = curve(b.spline);
  }
  const top = valueOf(o, "mTopTransform");
  if (top) {
    b.top = point(pointOf(top, "Translation"));
    const q = valueOf(top, "Rotation");
    if (isQuat(q)) b.topTurn = turn(q);
    const [start, end] = listOf(o, "mSnappedPassthroughs").map((hole) => (hole as { pathName?: string } | undefined)?.pathName || undefined);
    if (start || end) b.holes = [start, end];
  }
  const length = numberOf(o, "mLength") ?? numberOf(o, "mHeight") ?? numberOf(o, "mSnappedBuildingThickness");
  if (length !== undefined) b.length = length / M;
  const segments = numberOf(o, "mNumSegments");
  if (segments !== undefined) b.length = segments * LADDER_STEP;
  const stops = stopsOf(o);
  if (stops.length) b.stops = stops;
  const special = o.specialProperties;
  if (special.type === "PowerLineSpecialProperties" && special.source.pathName && special.target.pathName) {
    b.wire = [owner(special.source.pathName), owner(special.target.pathName)];
    // The place of a wire can be a little away from its end. The game saves the ends too, from the place of the wire and in its direction.
    const ends = listOf(listOf(o, "mWireInstances")[0], "CachedRelativeLocations").map((p) => placed(b, point(asPoint(entry(p)))));
    if (ends.length === 2) b.line = [ends[0], ends[1]];
  }
  const paint = pathOf(valueOf(o, "mCustomizationData"), "SwatchDesc");
  if (paint) b.paint = className(paint).replace(/^SwatchDesc_/, "");
  const recipe = pathOf(o, "mCurrentRecipe");
  if (recipe) b.recipe = className(recipe);
  const clock = numberOf(o, "mCurrentPotential") ?? numberOf(o, "mPendingPotential");
  if (clock !== undefined) b.clock = clock;
  const boost = numberOf(o, "mCurrentProductionBoost") ?? numberOf(o, "mPendingProductionBoost");
  if (boost !== undefined && boost > 0) b.boost = boost;
  const rules = rulesOf(o);
  if (rules.length) b.rules = rules;
  const priorities = listOf(o, "mInputPriorities").filter((v) => typeof v === "number");
  if (priorities.length) b.priorities = priorities;
  if (b.mod) b.settings = settingsOf(o);
  return b;
}

/** Give each building its ends, and forget the floor holes that are not in the file. The game saves an end as an object of its own, with the name of what it joins. */
function addEnds(buildings: BuildingData[], objects: (SaveEntity | SaveComponent)[]) {
  const byId = new Map(buildings.map((b) => [b.id, b]));
  for (const o of objects) {
    if (isEntity(o)) continue;
    const kind = /\.FG(Factory|Pipe)Connection(Component|Factory)$/.exec(o.typePath),
      b = byId.get(owner(o.instanceName)),
      name = o.instanceName.slice(o.instanceName.lastIndexOf(".") + 1);
    // A pole has an end that only helps the player to place a belt.
    if (!kind || !b || name.startsWith("SnapOnly")) continue;
    const to = pathOf(o, "mConnectedComponent");
    (b.ends ??= []).push({
      name,
      pipe: kind[1] === "Pipe",
      // A blueprint can hold the name of a building that is not a part of it. That end is free.
      ...(to && byId.has(owner(to)) && { to: [owner(to), to.slice(to.lastIndexOf(".") + 1)] as [string, string] }),
    });
  }
  // The same goes for a floor hole.
  for (const b of buildings) if (b.holes) b.holes = b.holes.map((id) => (id && byId.has(id) ? id : undefined)) as BuildingData["holes"];
  for (const b of buildings) if (b.stops) b.stops = b.stops.filter(({ id }) => byId.has(id));
  return buildings;
}

const channel = (v: number) => Math.round(Math.max(0, Math.min(1, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)) * 255);
const hex = ({ r, g, b }: { r: number; g: number; b: number }) => "#" + [r, g, b].map((v) => channel(v).toString(16).padStart(2, "0")).join("");

/**
 * Check the lists at the start of a file: what it costs, and its recipes. The parser believes any length that it reads there.
 * Thus a file that is not a blueprint can make it ask for all the memory of the browser.
 */
function checkHeader(file: ArrayBuffer) {
  const v = new DataView(file);
  let at = 24; // After three version numbers and the size of the designer.
  const int = () => {
      at += 4;
      return v.getInt32(at - 4, true); // It throws an error after the end of the file.
    },
    text = () => {
      const n = int();
      at += n < 0 ? -2 * n : n; // A length below zero is for a text with two bytes in each character.
    },
    list = (skip: () => void) => {
      const n = int();
      if (n < 0 || n * 8 > file.byteLength) throw new RangeError("The length of a list is wrong.");
      for (let i = 0; i < n; i++) skip();
    },
    reference = () => (text(), text());
  list(() => (reference(), int()));
  list(reference);
}

/**
 * Read a blueprint. main is the content of the .sbp file. config is the content of the .sbpcfg file, which has the description
 * and the color of the icon. The blueprint is complete without it.
 */
export function readBlueprint(name: string, main: ArrayBuffer, config?: ArrayBuffer): Blueprint {
  let header: BlueprintHeader, objects: (SaveEntity | SaveComponent)[];
  try {
    checkHeader(main);
    const reader = new ObjectReader(main);
    header = BlueprintHeader.Parse(reader);
    reader.inflateChunks();
    objects = reader.readObjects();
  } catch (cause) {
    throw new BlueprintError("This is not a blueprint file, or it comes from a version of the game that this page can't read.", { cause });
  }
  let about: BlueprintConfig | undefined;
  if (config)
    try {
      const reader = new BlueprintConfigReader(config);
      reader.context.saveVersion = HierarchyVersion.CreateOnHeader(header.saveVersion);
      about = BlueprintConfig.Parse(reader);
    } catch {
      // The model does not need this file.
    }
  const { x, y, z } = header.designerDimension ?? { x: 4, y: 4, z: 4 };
  return {
    name,
    description: about?.description?.trim() ?? "",
    color: about?.color && hex(about.color),
    icon: about?.iconID,
    designer: [x, y, z],
    cost: header.itemCosts.map(([item, n]): [string, number] => [className(item.pathName), n]).sort((a, b) => b[1] - a[1]),
    buildings: addEnds(objects.filter(isBuilding).map(building), objects),
    gameBuild: header.buildVersion,
  };
}
