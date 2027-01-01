// The plain data of a factory and its buildings. A Building and a Factory are made from it, and a blueprint file has the same.
import type { SplitterRule, Vec3 } from "../model/index.js";
import type { Purity } from "../items/recipes.js";

/** A rotation, as a quaternion. */
export type Quat = [x: number, y: number, z: number, w: number];

/** One building of a factory, as plain data. Sizes are in meters. The y axis points up, and x and z span the ground. */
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
   * The places where a belt or a pipe can join this building. In a new factory, a railway has ends too: TrackConnection0 and 1 of a track join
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

/** A rule for the items that one output of a splitter lets through. An output can have more than one rule. */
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

/** One connection of a building for a belt, a lift or a pipe. */
export interface End {
  /** The name in the game. Items go through a belt or a lift from ConveyorAny0 to ConveyorAny1. Others have Input or Output in the name. */
  name: string;
  pipe: boolean;
  /** What it joins: the id of the other building, and the name of its end. An end without it is free. */
  to?: [id: string, name: string];
}

/** A whole factory as plain data, such as from a blueprint file. */
export interface FactoryData {
  name: string;
  description: string;
  /** The color of the icon, as #rrggbb. */
  color?: string;
  /** The number of the icon in the game. */
  icon?: number;
  /** The size of its Blueprint Designer in foundations: along x, along z, and up. */
  designer: Vec3;
  /** What it costs to build: the class of each item, such as Desc_IronPlate, and how many. */
  cost: [item: string, count: number][];
  buildings: BuildingData[];
  /** The build number of the game that saved it. */
  gameBuild: number;
}

/** If an end is of a railway. Such a join has a direction, so only one of the two has it. */
export const isRailway = (end: string) => /^(Track|Platform|Guarded|Observed|Controlled)Connection/.test(end);

/** A point or a direction of a building, turned as the building is. */
export function turned([a, b, c, w]: Quat, [x, y, z]: Vec3): Vec3 {
  // The usual formula for a turn with a quaternion.
  const t = [2 * (b * z - c * y), 2 * (c * x - a * z), 2 * (a * y - b * x)];
  return [x + w * t[0] + b * t[2] - c * t[1], y + w * t[1] + c * t[0] - a * t[2], z + w * t[2] + a * t[1] - b * t[0]];
}
/** The place of a point of a building, such as a connector, in the factory. */
export const placed = ({ position, rotation }: Pick<BuildingData, "position" | "rotation">, p: Vec3): Vec3 => turned(rotation, p).map((v, i) => v + position[i]) as Vec3;
