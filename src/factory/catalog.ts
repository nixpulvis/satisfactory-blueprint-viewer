// What each building of the game is: its name, its layer, and its shape.
// data/buildings.json has the names and the sizes of the walls, floors and pillars from the documentation file of the game (Update 8).
// The game does not list the sizes of the machines there. They are below, and a new building needs one line.
import type { MachineKind, MaterialName } from "../model/index.js";
import type * as parts from "../model/parts.js";
import data from "./data/buildings.json" with { type: "json" };
import { words } from "./names.js";

/** The height of one segment of a ladder. The game saves how many segments a ladder has. */
export const LADDER_STEP = 2;

/** The layers of a drawn factory, with the names to show on a page. */
export const LAYERS = {
  machines: "Machines",
  belts: "Belts",
  pipes: "Pipes and tubes",
  power: "Power",
  floors: "Floors",
  walls: "Walls and roofs",
  other: "Other",
} as const;
/** A group of buildings that a page can show or hide, by its key in `LAYERS`. */
export type Layer = keyof typeof LAYERS;

/** The parts of the library that are a complete building. */
export type PartName =
  | "coalGenerator"
  | "fuelGenerator"
  | "industrialContainer"
  | "dimensionalDepot"
  | "fluidBuffer"
  | "awesomeSink"
  | "hub"
  | "spaceElevator"
  | "miner"
  | "waterExtractor"
  | "fan"
  | "hypertubeJunction"
  | "trainCar"
  | "trainPlatform"
  | "trainSignal"
  | "streetLight"
  | "floodlight"
  | "pipelineJunction"
  | "elevatorStop";
/** What a part takes, but not its place. */
export type PartOptions<K extends PartName> = Omit<NonNullable<Parameters<(typeof parts)[K]>[1]>, "at">;
/** A part, with the options of exactly that part. */
export type PartShape<K extends PartName = PartName> = {
  [P in K]: {
    is: "part";
    name: P;
    options?: PartOptions<P>;
    /** Quarter turns that bring its front from +z to +x. */
    turn?: number;
  };
}[K];

/**
 * The shape of a building. The sizes are in meters: w along x, l along z, h up. x and z are the directions of the building itself.
 * The origin is the middle of its bottom, or its middle if the shape says so.
 */
export type Shape =
  | { is: "machine"; kind: MachineKind; w: number; l: number; h: number }
  /** A box. mid says that the origin is the middle of its height. */
  | {
      is: "box";
      w: number;
      l: number;
      h: number;
      color: "primary" | "secondary" | "generator" | "extractor" | "steel" | "platform" | "concrete" | "splitter" | "power" | "dark" | "light" | "alien";
      mid?: boolean;
      /** The origin is the back of the box, and the box goes along x from there. */
      back?: boolean;
      /** It is a splitter or a merger, with arrows at its inputs and outputs. */
      ports?: PortName[];
      /** A sign shows its text, if it has one. */
      sign?: boolean;
    }
  /** A floor, 8 m or 4 m wide. */
  | { is: "floor"; w: number; l: number; h: number; glass?: boolean }
  | { is: "wall"; w: number; h: number; window?: boolean }
  /** A surface over a square, from the heights of its corners: -x -z, +x -z, +x +z, -x +z. solid fills the space below it. */
  | { is: "slope"; corners: [number, number, number, number]; solid: boolean }
  /** A part of the library, such as coal. */
  | PartShape
  | { is: "pole"; h: number }
  | { is: "support" }
  /** A ladder that goes up from its origin. Its back is at -x, on the wall. The player sets its height. */
  | { is: "ladder" }
  /** The shaft of a Personnel Elevator, 8 m × 8 m. The player sets its height, and its stops are buildings of their own. */
  | { is: "elevator" }
  /** A Hypertube Entrance. Its mouth is away from the tube that joins it. */
  | { is: "entrance" }
  /** A hole in a floor or a wall, for what goes through it. */
  | { is: "hole"; joins: "lift" | "pipe" | "hypertube"; wall?: boolean }
  /** A beam that goes from its origin along x. The origin is the middle of its end, and w is how thick it is. The player sets its length. */
  | { is: "beam"; w: number }
  /** Some boxes, for a building with a front. Each one has its two corners and its material. */
  | { is: "blocks"; h: number; list: [x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: MaterialName][] }
  /** A railing along z. */
  | { is: "railing"; l: number }
  /** A big or a small pillar support: a block that is w wide at its bottom and top wide at its top. The origin is its middle. */
  | { is: "taper"; w: number; top: number; h: number; color: MaterialName }
  /** A catwalk of 4 m × 4 m, with a railing on the sides in rails. A ramp starts at its origin and goes up along x. */
  | { is: "catwalk"; rails: Side[]; rise?: number }
  | { is: "belt"; mark: number }
  | { is: "lift"; mark: number }
  | { is: "pipe"; mark: number }
  | { is: "tube" }
  | { is: "rail" | "wire" };

/** The names of the belt connections of splitters and mergers in the game. */
export type PortName = `${"Input" | "Output"}${1 | 2 | 3}`;

/** A side of a catwalk, such as one with a rail. */
export type Side = "-x" | "+x" | "-z" | "+z";

/** What the catalog knows about a type of building. */
export interface Kind {
  name: string;
  layer: Layer;
  shape: Shape;
  /** Its size is a guess, because this list does not have the building. */
  guess?: boolean;
  /** This package knows nothing about it, thus its shape is only a small box. */
  unknown?: boolean;
}

interface Row {
  name?: string;
  size?: number[];
  w?: number;
  h?: number;
  d?: number;
}
const DATA: Record<string, Row> = data;

const machine = (kind: MachineKind, w: number, l: number, h: number): Partial<Kind> => ({
  layer: "machines",
  shape: { is: "machine", kind, w, l, h },
});
type Color = Extract<Shape, { is: "box" }>["color"];
const box = (w: number, l: number, h: number, color: Color, layer: Layer = "machines", mid = false): Partial<Kind> => ({
  layer,
  shape: { is: "box", w, l, h, color, mid },
});
const part = <K extends PartName>(name: K, layer: Layer, options?: PartOptions<K>): { layer: Layer; shape: PartShape<K> } => ({
  layer,
  shape: { is: "part", name, options },
});

const SPLITTER: PortName[] = ["Input1", "Output1", "Output2", "Output3"],
  MERGER: PortName[] = ["Input1", "Input2", "Input3", "Output1"],
  /** A splitter or a merger. */
  joint = (ports: PortName[]): Partial<Kind> => ({ layer: "belts", shape: { is: "box", w: 4, l: 4, h: 2, color: "splitter", mid: true, ports } });

const blocks = (h: number, list: Extract<Shape, { is: "blocks" }>["list"]): Partial<Kind> => ({ layer: "machines", shape: { is: "blocks", h, list } });

const KNOWN = {
  SmelterMk1: machine("smelter", 5, 10, 8.5),
  FoundryMk1: machine("foundry", 10, 10, 9),
  ConstructorMk1: machine("constructor", 8, 10, 8.5),
  AssemblerMk1: machine("assembler", 9, 16, 11),
  ManufacturerMk1: machine("manufacturer", 18, 20, 12),
  OilRefinery: machine("refinery", 10, 22, 30),
  Blender: machine("blender", 18, 16, 15),
  Packager: box(8, 8, 12, "steel"),
  MinerMk1: part("miner", "machines", { mark: 1 }),
  MinerMk2: part("miner", "machines", { mark: 2 }),
  MinerMk3: part("miner", "machines", { mark: 3 }),
  WaterPump: part("waterExtractor", "machines"),
  OilPump: blocks(20, [
    [-4, 0, -7, 4, 1, 7, "dark"],
    [-3.6, 1, -6.6, 3.6, 6, 0, "steel"],
    [-2.4, 6, -5.4, 2.4, 20, -0.6, "steel"],
    [-3.8, 9, -6, 3.8, 10.2, 0, "primary"],
    [-2.6, 1, 0, 2.6, 4, 6.6, "steel"],
  ]),
  // The sizes are from the wiki.
  FrackingSmasher: blocks(23, [
    [-10, 0, -10, 10, 2, 10, "dark"],
    [-7, 2, -7, 7, 12, 7, "steel"],
    [-8, 7, -8, 8, 8.2, 8, "primary"],
    [-3.5, 12, -3.5, 3.5, 23, 3.5, "steel"],
  ]),
  FrackingExtractor: blocks(5, [
    [-2, 0, -2, 2, 1, 2, "dark"],
    [-1.5, 1, -1.5, 1.5, 3.4, 1.5, "steel"],
    [-0.7, 3.4, -0.7, 0.7, 5, 0.7, "primary"],
  ]),
  // Its long side is along x: the wires in saved blueprints join it 18 m from its middle there.
  HadronCollider: box(38, 24, 32, "secondary"),
  Converter: { name: "Converter", ...box(16, 16, 18, "secondary") },
  QuantumEncoder: { name: "Quantum Encoder", ...box(22, 48, 17, "secondary") },
  GeneratorCoal: part("coalGenerator", "power"),
  GeneratorFuel: part("fuelGenerator", "power"),
  GeneratorBiomass_Automated: { name: "Biomass Burner", ...box(8, 8, 7, "generator", "power") },
  GeneratorBiomass: box(8, 8, 7, "generator", "power"),
  GeneratorNuclear: box(36, 43, 49, "generator", "power"),
  PowerStorageMk1: box(6, 6, 12, "power", "power"),
  // The sizes are from the wiki, and the directions from the wires in saved blueprints.
  TrainStation: { name: "Train Station", ...part("trainPlatform", "machines", { kind: "station" }) },
  TrainDockingStation: { name: "Freight Platform", ...part("trainPlatform", "machines", { kind: "item" }) },
  TrainDockingStationLiquid: { name: "Fluid Freight Platform", ...part("trainPlatform", "machines", { kind: "fluid" }) },
  TruckStation: { name: "Truck Station", ...box(16, 22, 12, "secondary") },
  DroneStation: { name: "Drone Port", ...box(24, 24, 15, "secondary") },
  StorageContainerMk1: box(5, 10, 4, "primary"),
  StorageContainerMk2: part("industrialContainer", "machines"),
  StoragePlayer: box(1, 2, 1, "primary"),
  CentralStorage: { name: "Dimensional Depot Uploader", ...part("dimensionalDepot", "machines") },
  PipeStorageTank: box(6, 6, 8, "extractor"),
  IndustrialTank: part("fluidBuffer", "machines"),
  // In the game its input is at +z, and its middle is at +2.
  ResourceSink: { layer: "machines", shape: { is: "part", name: "awesomeSink", turn: 2 } },
  // A blueprint can't have one, but a plan can. Its size and its inputs are from the game's files, and a save has the same.
  SpaceElevator: part("spaceElevator", "machines"),
  // The front of the next four is at -x.
  TradingPost: part("hub", "machines"),
  ResourceSinkShop: blocks(5, [
    [-2, 0, -3, 2, 0.6, 3, "dark"],
    [-1, 0.6, -2.8, 1.8, 5, 2.8, "primary"],
    [-1.1, 1.6, -1.8, -1, 4, 1.8, "light"],
  ]),
  Mam: blocks(5, [
    [-2.5, 0, -4.5, 3.4, 0.8, 4.5, "dark"],
    [-0.1, 0.8, -4.2, 3.2, 5, 4.2, "steel"],
    [-0.2, 1.6, -2.3, -0.1, 4, 2.3, "light"],
  ]),
  WorkBench: box(4, 3, 3, "steel"),
  Workshop: blocks(5.5, [
    [-3, 0, -5, 3, 0.8, 5, "dark"],
    [0, 0.8, -4.7, 2.8, 5.5, 4.7, "secondary"],
    [-2.6, 0.8, -4.7, 0, 1.3, 4.7, "primary"],
  ]),
  ConveyorAttachmentSplitter: joint(SPLITTER),
  ConveyorAttachmentMerger: joint(MERGER),
  ConveyorAttachmentMergerPriority: { name: "Priority Merger", ...joint(MERGER) },
  ConveyorAttachmentSplitterSmart: joint(SPLITTER),
  ConveyorAttachmentSplitterProgrammable: joint(SPLITTER),
  PipelineJunction_Cross: part("pipelineJunction", "pipes"),
  PipelinePump: box(2, 2, 2, "steel", "pipes", true),
  PipelinePumpMk2: box(2, 2, 2, "steel", "pipes", true),
  Valve: box(1.6, 1.6, 1.6, "steel", "pipes", true),
  PipelineFlowIndicator: { name: "Pipeline Flow Indicator", ...box(0.6, 0.6, 0.6, "light", "pipes", true) },
  PipeHyperStart: { layer: "pipes", shape: { is: "entrance" } },
  FoundationPassthrough_Lift: { layer: "belts", shape: { is: "hole", joins: "lift" } },
  FoundationPassthrough_Pipe: { layer: "pipes", shape: { is: "hole", joins: "pipe" } },
  FoundationPassthrough_Hypertube: { layer: "pipes", shape: { is: "hole", joins: "hypertube" } },
  // Nobody checked in which direction these go through a wall.
  ConveyorWallHole: { layer: "belts", shape: { is: "hole", joins: "lift", wall: true }, guess: true },
  PipelineSupportWallHole: { layer: "pipes", shape: { is: "hole", joins: "pipe", wall: true }, guess: true },
  HyperTubeWallHole: { layer: "pipes", shape: { is: "hole", joins: "hypertube", wall: true }, guess: true },
  PowerPoleMk1: { layer: "power", shape: { is: "pole", h: 7 } },
  PowerPoleMk2: { layer: "power", shape: { is: "pole", h: 7.6 } },
  PowerPoleMk3: { layer: "power", shape: { is: "pole", h: 8.9 } },
  PowerTower: { name: "Power Tower", layer: "power", shape: { is: "pole", h: 26 } },
  PowerTowerPlatform: { name: "Power Tower Platform", layer: "power", shape: { is: "pole", h: 26 } },
  PowerSwitch: box(2, 1, 3, "power", "power"),
  PriorityPowerSwitch: box(2, 1, 3, "power", "power"),
  LightsControlPanel: box(2, 1, 3, "dark", "power"),
  // Its light goes to +z.
  StreetLight: part("streetLight", "other", { direction: 1 }),
  FloodlightPole: {
    layer: "other",
    shape: {
      is: "blocks",
      h: 24,
      list: [
        [-0.2, 0, -0.2, 0.2, 23.8, 0.2, "power"],
        [-0.7, 23.8, -0.7, 0.7, 24.2, 0.7, "power"],
      ],
    },
  },
  FloodlightWall: { layer: "other", shape: { is: "part", name: "floodlight", turn: 1 } },
  CeilingLight: { ...box(2, 12, 0.6, "light", "other", true), guess: true },
  Ladder: { layer: "other", shape: { is: "ladder" } },
  Elevator: { name: "Personnel Elevator", layer: "other", shape: { is: "elevator" } },
  // Its door is at +x, as its plug is there in the saves.
  ElevatorFloorStop: { name: "Elevator Floor Stop", ...part("elevatorStop", "other") },
  LargeFan: { layer: "other", shape: { is: "part", name: "fan", turn: 1 } },
  // A signal is at the joint of two tracks, and trains go toward its +x.
  RailroadBlockSignal: { name: "Block Signal", ...part("trainSignal", "other", { kind: "block" }) },
  RailroadPathSignal: { name: "Path Signal", ...part("trainSignal", "other", { kind: "path" }) },
  RailroadSwitchControl: { name: "Railroad Switch Control", ...box(1, 1, 1, "steel", "other"), guess: true },
  HyperTubeJunction: { name: "Hypertube Junction", ...part("hypertubeJunction", "pipes") },
  HypertubeTJunction: { name: "Hypertube Branch", ...part("hypertubeJunction", "pipes", { openings: [[1, 0, 0], [-1, 0, 0], [-0.5, 0, 0.87]] }) }, // prettier-ignore
  RailroadTrack: { layer: "other", shape: { is: "rail" } },
  // The cars of a train go along x. No blueprint can have them.
  Locomotive: { name: "Electric Locomotive", ...part("trainCar", "other", { engine: true }) },
  FreightWagon: { name: "Freight Car", ...part("trainCar", "other") },
} satisfies Record<string, Partial<Kind>>;
/** The class names of the buildings that have their own entry in the catalog of shapes, without `Build_` and `_C`. */
export type BuildingType = keyof typeof KNOWN;

// The width and the height of the signs.
const SIGNS = {
  Square_Tiny: [0.5, 0.5],
  Square_Small: [1, 1],
  Square: [2, 2],
  Portrait: [1, 1.5],
  Small: [2, 0.5],
  SmallWide: [3, 0.5],
  SmallVeryWide: [4, 0.5],
  Medium: [2, 1],
  Large: [8, 4],
  Huge: [16, 8],
} satisfies Record<string, [width: number, height: number]>;
/** The size of a sign, as in its class in the game. */
export type SignSize = keyof typeof SIGNS;

// The sides of the catwalks that have a railing, from how they join each other in a save.
const CATWALKS: Record<string, Side[]> = {
  CatwalkStraight: ["-z", "+z"],
  CatwalkCorner: ["+x", "-z"],
  CatwalkT: ["+x"],
  CatwalkCross: [],
};

/** The corners of a floor or a roof that goes up in one direction, or that is the corner between two of those. The high side is at -x. */
function slope(h: number, corner?: "in" | "out"): [number, number, number, number] {
  const a = h / 2;
  // The four places are -x -z, +x -z, +x +z, -x +z. These come from a blueprint in which roofs of each type touch each other.
  if (corner === "out") return [-a, -a, a, -a];
  if (corner === "in") return [a, a, -a, a];
  return [a, -a, -a, a];
}

/** Look up the shape and the other catalog data of a building. Pass its class name in the game, without `Build_` and `_C`. */
export function kindOf(type: string): Kind {
  const row = DATA[type] ?? {},
    known = Object.hasOwn(KNOWN, type) ? (KNOWN as Record<string, Partial<Kind>>)[type] : undefined,
    name = known?.name ?? row.name ?? words(type),
    is = (layer: Layer, shape: Shape, guess = false): Kind => ({ name, layer, shape, ...(guess && { guess }) });
  if (known) return { layer: "other", shape: { is: "box", w: 2, l: 2, h: 2, color: "steel" }, ...known, name };
  const mark = +(type.match(/Mk(\d)/i)?.[1] ?? 1),
    has = (r: RegExp) => r.test(type);
  if (has(/^ConveyorBelt/)) return is("belts", { is: "belt", mark });
  if (has(/^ConveyorLift/)) return is("belts", { is: "lift", mark });
  if (has(/^Pipeline(MK2)?(_NoIndicator)?$/i)) return is("pipes", { is: "pipe", mark });
  if (has(/^PipeHyper$/)) return is("pipes", { is: "tube" });
  if (has(/^RailroadTrack/)) return is("other", { is: "rail" });
  if (has(/^(PowerLine|XmassLightsLine)/)) return is("power", { is: "wire" });
  if (has(/^Conveyor(Pole|Ceiling)/)) return is("belts", { is: "support" });
  if (has(/^(Pipe.*Support|HyperPole|HyperTubeWallSupport)/)) return is("pipes", { is: "support" });
  if (has(/^PowerPoleWallDouble/)) return is("power", { is: "box", w: 1.4, l: 0.8, h: 0.8, color: "power", mid: true });
  if (has(/^PowerPoleWall/)) return is("power", { is: "box", w: 1, l: 0.8, h: 0.8, color: "power", mid: true, back: true });
  // Names such as 8x4 have the size of the building: its width and its height.
  const size = type.match(/_(\d+)x(\d+)/),
    h = row.h ?? (size ? +size[2] : undefined);
  if (has(/^Roof/)) {
    const corner = has(/InCorner/) ? "in" : has(/OutCorner/) ? "out" : undefined;
    if (!h) return is("walls", { is: "slope", corners: [0, 0, 0, 0], solid: false });
    const c = slope(h, corner);
    // The origin of a corner is its bottom, and the origin of a straight one is its middle.
    return is("walls", { is: "slope", corners: corner ? (c.map((v) => v + h / 2) as typeof c) : c, solid: false });
  }
  // The high side and the origin of stairs are the same as those of a ramp. A save shows it.
  if (has(/^Stair_/)) return is("floors", { is: "slope", corners: slope(h ?? 4), solid: true });
  if (has(/Ramp/i) && !has(/Railing|Walkway|Catwalk|Wall/)) {
    const double = has(/Double|8x8x8/),
      corner = has(/DownCorner|Diagonal_8x\d_01|DCorner|Corner_02/) ? "out" : has(/UpCorner|Diagonal_8x\d_02|UCorner|Corner_01/) ? "in" : undefined;
    // A save shows that the high side of a straight ramp is at -x. For the others, this list uses the side of the roofs.
    return is("floors", { is: "slope", corners: slope((h ?? 2) * (double ? 2 : 1), corner), solid: true }, !has(/^Ramp_(Concrete_)?8x\d(_01)?$/));
  }
  if (has(/^(Foundation|Flat_Frame|QuarterPipeMiddle)/)) {
    const half = has(/^QuarterPipeMiddle/);
    return is("floors", { is: "floor", w: half ? (row.d ?? 4) : 8, l: row.w ?? 8, h: h ?? 1, glass: has(/Glass/) }, half);
  }
  if (has(/QuarterPipe/)) return is("floors", { is: "floor", w: 8, l: 8, h: h ?? 4 }, true);
  if (has(/Wall/)) return is("walls", { is: "wall", w: row.w ?? (size ? +size[1] : 8), h: h ?? 4, window: has(/Window/) });
  if (has(/^(Pillar|PillarBase|PillarTop)/)) {
    const [w, l, up] = row.size ?? [4, 4, 4];
    // Only the concrete ones look like concrete. The supports are from the set of the metal ones.
    const color = has(/Concrete/) ? "concrete" : "secondary";
    if (has(/^PillarBase/)) return is("floors", { is: "taper", w, top: w / 2, h: up, color });
    return is("floors", { is: "box", w, l, h: up, color, mid: true });
  }
  if (CATWALKS[type]) return is("floors", { is: "catwalk", rails: CATWALKS[type] });
  if (type === "CatwalkRamp") return is("floors", { is: "catwalk", rails: ["-z", "+z"], rise: 2 });
  if (has(/^(Walkway|Catwalk)/)) return is("floors", { is: "box", w: 4, l: 4, h: 0.4, color: "secondary", mid: true }, has(/Ramp|Stairs/));
  if (has(/^(Fence|Railing)/)) return is("floors", { is: "railing", l: row.w ?? 4 });
  if (has(/^(Concrete_Barrier|SM_Railing)/)) return is("floors", { is: "box", w: 0.2, l: row.w ?? 4, h: h ?? 1, color: "primary" });
  if (has(/^Beam_Connector/)) return is("floors", { is: "box", w: 1.1, l: 1.1, h: 1.1, color: "dark", mid: true });
  if (has(/^Beam/)) return is("floors", { is: "beam", w: row.w ?? (has(/Cable/) ? 0.3 : 1) }, !row.w);
  if (has(/^StandaloneWidgetSign/)) {
    const [w, up] = (SIGNS as Record<string, [number, number]>)[type.replace("StandaloneWidgetSign_", "")] ?? [2, 1];
    // The front is at +z.
    return is("other", { is: "box", w, l: 0.15, h: up, color: "primary", mid: true, sign: true });
  }
  // Something else, such as a building of a mod: a small box at its place.
  return { ...is("other", { is: "box", w: 2, l: 2, h: 2, color: "alien" }, true), unknown: true };
}
