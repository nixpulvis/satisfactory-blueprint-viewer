// A factory of any size: buildings, and other factories. A blueprint is only the form that the game saves, and the designer is a limit of that.
import { kindOf } from "./catalog.js";
import { chainPower } from "./chain.js";
import { connectorsOf } from "./connectors.js";
import { drawCopy, upperFloor, type CopyOptions, type DrawnCopy } from "./copy.js";
import { countBuildings, drawFactory, type Drawn } from "./draw.js";
import { upgraded } from "./marks.js";
import { BlueprintError, readBlueprint } from "../blueprint/read.js";
import { placed, type FactoryData, type BuildingData, type End, type Quat } from "./building-data.js";
import { costOf, hung, sortedCost, sumCosts, type Cost } from "./cost.js";
import { isRailway } from "./building-data.js";
import { writeBlueprint, type BlueprintFiles } from "../blueprint/write.js";
import type { Model, Vec3 } from "../model/index.js";
import { isLine, isOut, isSink, isWorker, joints, keyOf, keyIn, type Place } from "../production/joined.js";
import { placeOf, type Lane } from "../production/lanes.js";
import { Item, ItemMap } from "../items/item.js";
import type { Setting } from "../production/numbers.js";
import { outlineOf, type FactoryPort } from "../production/piece.js";
import { BELTS, PIPES } from "../items/recipes.js";
import { turnLanes } from "../production/turned.js";
import { Analysis } from "./analysis.js";
import { Layout } from "./layout.js";
import { Belt, Building, Lift, Machine, Pipe, PowerLine, checkMark, itemsIn, place, type Size } from "./building.js";
import { Network, type Link, type NetworkNode } from "./network.js";

const SIZES = { "Mk.1": [4, 4, 4], "Mk.2": [5, 5, 5], "Mk.3": [6, 6, 6] } satisfies Record<string, Vec3>;
/** The mark of a Blueprint Designer. */
export type DesignerName = keyof typeof SIZES;

/** The width of a foundation. A designer counts its height in these too. */
const TILE = 8,
  /** How far something can stick out of a designer: rounded numbers, and shapes that are a little larger than in the game. */
  SLACK = 0.2,
  /** How near two open ends must be to each other to join. */
  TOUCH = 0.1;

/** A factory that is a part of another factory, with its place. */
export interface FactoryPart {
  /** Each part has another one, without a slash. The buildings in it get the id of the part and a slash before their own. */
  id: string;
  factory: Factory;
  /** Where its middle stands. */
  at?: Vec3;
  /** Quarter turns, as in the models. */
  turns?: number;
}
export interface FactoryOptions {
  name?: string;
  description?: string;
  /** The color of the icon, as #rrggbb. */
  color?: string;
  /** The number of the icon in the game. */
  icon?: number;
  /** Buildings and machines, or their plain data. */
  buildings?: readonly BuildingData[];
  parts?: readonly FactoryPart[];
  /** The Blueprint Designer of its file. A new factory has none. */
  designer?: Vec3;
  /** What its own buildings cost as its file says, without the parts. Without it, the factory adds up what they cost. */
  cost?: Cost;
  gameBuild?: number;
}
export interface WriteOptions {
  /** Check that it fits in this designer. Without it, the factory can have any size. */
  designer?: DesignerName | Vec3;
  /** The content of the .sbp file that the factory is from. */
  original?: ArrayBuffer;
}

/** The error for a factory that does not fit in its Blueprint Designer. You can show the message to the person. */
export class FitError extends BlueprintError {
  constructor(
    message: string,
    /** The buildings that stick out. */
    readonly outside: Building[],
  ) {
    super(message);
  }
}

const sizeOf = (designer: DesignerName | Vec3): Vec3 => (typeof designer === "string" ? SIZES[designer] : designer);

/** A building with other ids, in a part that stands somewhere else. What is relative to the building stays. */
function moved(b: BuildingData, { id, at = [0, 0, 0], turns = 0 }: Omit<FactoryPart, "factory">): BuildingData {
  const inside = (other: string) => `${id}/${other}`,
    [s, c] = [Math.sin((turns * Math.PI) / 4), Math.cos((turns * Math.PI) / 4)],
    place = (p: Vec3) => placed({ position: at, rotation: [0, s, 0, c] }, p),
    [x, y, z, w] = b.rotation;
  return {
    ...b,
    id: inside(b.id),
    position: place(b.position),
    // The turn of the part comes after the one of the building.
    rotation: [c * x + s * z, c * y + s * w, c * z - s * x, c * w - s * y] satisfies Quat,
    ...(b.line && { line: b.line.map(place) as [Vec3, Vec3] }),
    ...(b.wire && { wire: b.wire.map(inside) as [string, string] }),
    ...(b.holes && { holes: b.holes.map((hole) => hole && inside(hole)) as BuildingData["holes"] }),
    ...(b.stops && { stops: b.stops.map((stop) => ({ ...stop, id: inside(stop.id) })) }),
    ...(b.ends && { ends: b.ends.map((e) => (e.to ? { ...e, to: [inside(e.to[0]), e.to[1]] as Place } : e)) }),
  };
}

/** The buildings, with the open belts and pipes of different parts joined where they meet. partOf tells the part of a building. */
function joinParts(buildings: BuildingData[], partOf: (id: string) => string | undefined): BuildingData[] {
  const joined = joints(buildings),
    open = buildings
      .flatMap((b) =>
        (b.ends ?? []).flatMap((e) => {
          if (joined.has(keyOf(b.id, e.name)) || !(isLine(b) || connectorsOf(b.type).some((c) => c.name === e.name))) return [];
          return { b, e, at: placeOf(b, e.name), part: partOf(b.id) };
        }),
      )
      .sort((p, q) => p.at[0] - q.at[0]),
    to = new Map<string, Place>(),
    taken = new Set<string>();
  open.forEach((p, i) => {
    const key = keyOf(p.b.id, p.e.name);
    if (taken.has(key)) return;
    for (let k = i + 1; k < open.length && open[k].at[0] - p.at[0] < TOUCH; k++) {
      const q = open[k],
        other = keyOf(q.b.id, q.e.name);
      if (taken.has(other) || p.part === q.part || p.e.pipe !== q.e.pipe || p.at.some((v, n) => Math.abs(v - q.at[n]) >= TOUCH)) continue;
      // A belt goes on only where the other one starts.
      if (!p.e.pipe && isOut(p.b, p.e) === isOut(q.b, q.e)) continue;
      to.set(key, [q.b.id, q.e.name]).set(other, [p.b.id, p.e.name]);
      taken.add(key).add(other);
      break;
    }
  });
  if (!to.size) return buildings;
  return buildings.map((b) =>
    b.ends?.some((e) => to.has(keyOf(b.id, e.name))) ? { ...b, ends: b.ends.map((e) => (to.has(keyOf(b.id, e.name)) ? { ...e, to: to.get(keyOf(b.id, e.name)) } : e)) } : b,
  );
}

/**
 * Each join of a belt or a pipe is at both of its ends, as in a file of the game. A new belt knows what it joins, but not the other way round. What is not in the
 * factory any more makes room for what came in its place.
 */
function joinBoth(buildings: readonly Building[]) {
  const byId = new Map(buildings.map((b) => [b.id, b]));
  for (const b of buildings)
    for (const { name, pipe, to } of b.ends ?? []) {
      const other = to && byId.get(to[0]);
      if (!other || isRailway(name)) continue;
      const own = other.ends?.find((e) => e.name === to[1]);
      if (own?.to && byId.has(own.to[0])) continue;
      const end: End = { ...own, name: to[1], pipe, to: [b.id, name] };
      other.ends = own ? other.ends!.map((e) => (e === own ? end : e)) : [...(other.ends ?? []), end];
    }
}

/** What a function gives for a building that stays as it is. */
type Nothing = undefined | null | false | 0;
/** What the function gives for each building, by its id, without those that stay. */
const chosen = <B extends Building, T>(buildings: readonly B[], choose: (b: B) => T | Nothing) =>
  new Map(
    buildings.flatMap((b): [string, T][] => {
      const value = choose(b);
      return value ? [[b.id, value]] : [];
    }),
  );
/** A copy of a machine with other settings. */
function changedMachine(b: BuildingData, setting: Setting): Machine {
  const machine = Building.from({ ...b }) as Machine;
  for (const [name, value] of Object.entries(setting)) {
    if (value === undefined) continue;
    if (!(name in machine)) throw new Error(`${machine.name} has no ${name}.`);
    Object.assign(machine, { [name]: value });
  }
  return machine;
}

/** A building as plain data, as a file gives it. */
const plain = (b: BuildingData): BuildingData =>
  Object.fromEntries(Object.entries({ ...b, recipe: keyIn(b.recipe), fuel: keyIn(b.fuel), item: keyIn(b.item) }).filter(([, v]) => v !== undefined)) as unknown as BuildingData;

/** The highest and the lowest point of a building. */
function heightsOf(b: BuildingData): [low: number, high: number] {
  const { shape: s } = kindOf(b.type),
    y = b.position[1],
    h = "h" in s ? s.h : 0,
    line = b.path ?? (b.top && [[0, 0, 0] as Vec3, b.top]);
  if (line) {
    const all = line.map((p) => placed(b, p)[1]);
    return [Math.min(...all), Math.max(...all)];
  }
  return s.is === "floor" ? [y - h / 2, y + h / 2] : [y, y + h];
}

/**
 * A factory of any size, which contains buildings and other factories. A factory never changes. Methods such as `with` and `add` return a new factory.
 *
 * If an open belt or pipe of one part ends at the same place as one of another part, the factory joins the two.
 */
export class Factory {
  /** How large a blueprint can be in each Blueprint Designer, in foundations of 8 m: along x, along z, and up. */
  static readonly blueprintSizes: Readonly<Record<DesignerName, Vec3>> = SIZES;

  readonly name: string;
  readonly description: string;
  readonly color?: string;
  readonly icon?: number;
  /** Its own buildings, without those of its parts. */
  readonly buildings: readonly Building[];
  readonly parts: readonly FactoryPart[];
  readonly designer?: Vec3;
  private readonly known: {
    machines?: Machine[];
    all?: BuildingData[];
    cost?: Cost;
    flat?: Factory;
    whole?: FactoryData;
    analysis?: Analysis;
    layout?: Layout;
    belts?: Network;
    pipes?: Network;
    power?: Network;
  } = {};

  constructor(private readonly options: FactoryOptions = {}) {
    const { name = "", description = "", color, icon, buildings = [], parts = [], designer } = options;
    this.name = name;
    this.description = description;
    this.color = color;
    this.icon = icon;
    this.buildings = buildings.map(Building.from);
    joinBoth(this.buildings);
    this.buildings.forEach(place);
    this.parts = parts;
    this.designer = designer;
    if (new Set(parts.map((p) => p.id)).size < parts.length) throw new Error("Two parts of the factory have the same id.");
    if (parts.some((p) => p.id.includes("/"))) throw new Error("The id of a part can't have a slash in it.");
  }

  /** Read the .sbp file of a blueprint, and its .sbpcfg file for the description. It throws a BlueprintError if it is not one. */
  static readBlueprint(name: string, sbp: ArrayBuffer, sbpcfg?: ArrayBuffer): Factory {
    return new Factory(readBlueprint(name, sbp, sbpcfg));
  }

  /** Its own machines, with the generators and the extractors. */
  get machines(): readonly Machine[] {
    return (this.known.machines ??= this.buildings.filter((b) => b instanceof Machine));
  }
  /** The same factory with something else in it, such as other buildings. */
  with(changes: FactoryOptions): Factory {
    return new Factory({ ...this.options, buildings: this.buildings, ...(changes.buildings && { cost: undefined }), ...changes });
  }
  /** The factory with one more part. */
  add(part: FactoryPart): Factory {
    return this.with({ parts: [...this.parts, part] });
  }
  /**
   * The factory with other recipes, fuels, clock speeds or Somersloops. The function gets each machine of flat, and gives what changes, or nothing. What the game does
   * not have throws an error, as on a machine.
   */
  withSettings(settingOf: (machine: Machine) => Setting | Nothing): Factory {
    return this.change(chosen(this.flat.machines, settingOf), (data, own) => ({
      ...data,
      buildings: data.buildings.map((b) => {
        const setting = own.get(b.id);
        return setting ? changedMachine(b, setting) : b;
      }),
    }));
  }
  /**
   * The factory with faster belts, lifts and pipes. The function gets each one of flat, and gives the least mark for it, or nothing. One that is faster stays,
   * unless the marks are exact.
   */
  withMarks(markOf: (line: Belt | Lift | Pipe) => number | Nothing, options: { exact?: boolean } = {}): Factory {
    const lines = this.flat.buildings.filter((b) => b instanceof Belt || b instanceof Lift || b instanceof Pipe),
      marks = chosen(lines, markOf);
    for (const line of lines) if (marks.has(line.id)) checkMark(line.name.replace(/ Mk\.\d$/, ""), marks.get(line.id)!, line instanceof Pipe ? PIPES : BELTS);
    return this.change(marks, (data, own) => upgraded(data, own, options));
  }
  /** The factory with some of the lanes of its layout the other way round, so that their items come in at the other end. All ids stay the same. */
  withTurnedLanes(lanes: Iterable<Pick<Lane, "lines" | "joints">>): Factory {
    const all = new Map([...lanes].flatMap(({ lines, joints }) => [...lines, ...joints].map((id) => [id, true] as const)));
    return this.change(all, (data, own) => turnLanes(data, [{ lines: new Set(own.keys()), joints: new Set() }]));
  }
  /**
   * The factory without its power poles: the power lines go from building to building. In the game this needs the research Upgraded Power Connectors.
   * The lines go through all of the factory, thus it is flat.
   */
  withChainedPower(): Factory {
    return this.flat.with({ buildings: chainPower(this.whole).buildings });
  }
  /** Change the own buildings, and those of the parts with the ids that they have there. */
  private change<T>(all: ReadonlyMap<string, T>, change: (data: FactoryData, own: Map<string, T>) => FactoryData): Factory {
    if (!all.size) return this;
    return this.with({
      buildings: change(this.dataOf(this.buildings), new Map(all)).buildings,
      parts: this.parts.map((part) => {
        const start = part.id + "/";
        return { ...part, factory: part.factory.change(new Map([...all].flatMap(([id, v]) => (id.startsWith(start) ? [[id.slice(start.length), v] as const] : []))), change) };
      }),
    });
  }

  /** The same factory without parts: all their buildings are its own. */
  get flat(): Factory {
    if (!this.parts.length) return this;
    return (this.known.flat ??= this.with({
      buildings: this.all,
      parts: [],
      designer: undefined,
      cost: this.costKeys,
      gameBuild: this.gameBuild,
    }));
  }
  /** All buildings of flat. */
  private get all(): readonly BuildingData[] {
    if (!this.parts.length) return this.buildings;
    return (this.known.all ??= joinParts(
      [...this.buildings, ...this.parts.flatMap((part) => part.factory.flat.buildings.map((b) => moved(b, part)))],
      (id) => this.partOf(id)?.id,
    ));
  }
  /** The part that has a building of flat. */
  private partOf(id: string): FactoryPart | undefined {
    return this.parts.find((part) => id.startsWith(part.id + "/"));
  }
  /**
   * What it costs to build: each item, and how many. It is the cost in the file if nothing changed since then, and the sum
   * of its buildings otherwise. That sum does not have what this library does not know, such as a building of a mod.
   */
  get cost(): [item: Item, count: number][] {
    return itemsIn(this.costKeys);
  }
  private get costKeys(): Cost {
    return (this.known.cost ??= sortedCost(sumCosts([this.options.cost ?? this.ownCost, ...this.parts.map((p) => p.factory.costKeys)])));
  }
  private get ownCost(): Cost {
    const byId = new Map(this.all.map((b) => [b.id, b]));
    return sumCosts(this.buildings.map((b) => (b.mod ? [] : (costOf(hung(b, (id) => byId.get(id))) ?? []))));
  }
  /** The newest build number of the game that saved a part of it. */
  get gameBuild(): number {
    return Math.max(this.options.gameBuild ?? 0, ...this.parts.map((p) => p.factory.gameBuild));
  }

  /** What it does: what goes in and out, what each building does, the power, and the problems. */
  get analysis(): Analysis {
    return (this.known.analysis ??= new Analysis(this));
  }
  /** Where its belts and pipes go: the lanes, the ways through it, and the clashes. */
  get layout(): Layout {
    return (this.known.layout ??= new Layout(this));
  }
  /** Which machine or part brings solid items to which. */
  get belts(): Network {
    return (this.known.belts ??= this.itemNetwork(false));
  }
  /** Which machine or part brings fluids to which. */
  get pipes(): Network {
    return (this.known.pipes ??= this.itemNetwork(true));
  }
  /** The power lines, with all that they join. */
  get power(): Network {
    return (this.known.power ??= this.powerNetwork());
  }

  private itemNetwork(fluid: boolean): Network {
    const { analysis } = this,
      { routes } = analysis,
      nodeOf = ({ id }: Building) => this.partOf(id)?.id ?? id,
      mine = routes.filter((r) => r.item.isFluid === fluid),
      used = new Set(mine.flatMap(({ from, to }) => [from, to].flatMap((b) => (b ? nodeOf(b) : [])))),
      inputs = new Map<string, { to: string; item: Item }>(),
      outputs = new Map<string, { from: string; item: Item }>(),
      links = new Map<string, Link>(),
      nodes: NetworkNode[] = [];
    for (const building of this.buildings) {
      if (!isWorker(building) && !isSink(building)) continue;
      const net = new Map<Item, number>(),
        work = analysis.of(building),
        add = (list: ItemMap, sign: number) => {
          for (const [item, rate] of list) if (item.isFluid === fluid) net.set(item, (net.get(item) ?? 0) + sign * rate);
        };
      add(work.out, 1);
      add(work.in, -1);
      if (used.has(building.id) || net.size) nodes.push({ id: building.id, net, building });
    }
    for (const { id, factory } of this.parts) {
      const net = new Map([...factory.analysis.net].filter(([item]) => item.isFluid === fluid));
      if (used.has(id) || net.size) nodes.push({ id, net, ports: factory.ports.filter((p) => p.pipe === fluid), factory });
    }
    for (const { from, to, item } of mine) {
      const [a, b] = [from, to].map((b) => b && nodeOf(b));
      if (a !== undefined && b !== undefined) {
        // What stays inside of a part is in the network of that part.
        const id = [a, b, item.key].join(" ");
        if (a !== b) links.set(id, { id, from: a, to: b, item });
      } else if (b !== undefined) inputs.set([b, item.key].join(" "), { to: b, item });
      else if (a !== undefined) outputs.set([a, item.key].join(" "), { from: a, item });
    }
    return new Network({ nodes, links: links.values(), inputs: inputs.values(), outputs: outputs.values() });
  }

  private powerNetwork(): Network {
    const lines = this.flat.buildings.flatMap((b): [id: string, from: string, to: string][] => [
        ...(b instanceof PowerLine && b.wire ? [[b.id, ...b.wire] as [string, string, string]] : []),
        // The game joins the floors of an elevator inside of it.
        ...(b.stops ?? []).map((stop): [string, string, string] => [`${b.id} ${stop.id}`, b.id, stop.id]),
      ]),
      ids = new Set(this.flat.buildings.map((b) => b.id)),
      nodeOf = (id: string) => this.partOf(id)?.id ?? id,
      links = lines.filter(([, a, b]) => ids.has(a) && ids.has(b)).map(([id, a, b]) => ({ id, from: nodeOf(a), to: nodeOf(b), item: Item.power })),
      used = new Set(links.flatMap((l) => [l.from, l.to])),
      netOf = (made: number, needed: number) => new Map(made === needed ? [] : [[Item.power, made - needed]]),
      nodes: NetworkNode[] = [];
    for (const building of this.buildings) {
      const { production, consumption } = this.analysis.of(building);
      if (used.has(building.id) || production || consumption) nodes.push({ id: building.id, net: netOf(production, consumption), building });
    }
    for (const { id, factory } of this.parts) {
      const { production, consumption } = factory.analysis.power;
      if (used.has(id) || production || consumption) nodes.push({ id, net: netOf(production, consumption), factory });
    }
    return new Network({ nodes, links: links.filter((l) => l.from !== l.to) });
  }

  /** Draw it in a model, with a group for each layer. The result finds the building that a person points at. */
  draw(model: Model): Drawn<Building> {
    // What it finds is what it got, and those are the buildings of this factory.
    return drawFactory(model, this.whole) as Drawn<Building>;
  }
  /** Draw it as one of many copies, such as in a row. If it has an upper floor, the viewer can move that away from the lower one. */
  drawCopy(model: Model, { group = model.root, ...options }: CopyOptions = {}): DrawnCopy {
    return drawCopy(model, group, this.whole, options);
  }
  /** The openings where its belts and pipes come in and go out. */
  get ports(): FactoryPort[] {
    return this.analysis.piece.ports;
  }
  /** The `ports` where something comes in. */
  get inputs(): FactoryPort[] {
    return this.ports.filter((p) => !p.out);
  }
  /** The `ports` where something goes out. */
  get outputs(): FactoryPort[] {
    return this.ports.filter((p) => p.out);
  }
  /** The corners of the space that it takes. Where it has no floor, that is whole foundations, which a player builds below it. */
  get space(): { min: Vec3; max: Vec3 } {
    const { min, max } = this.analysis.piece;
    return { min, max };
  }
  /** The corners of its buildings alone, without the rest of the foundations below them. Two factories can share a foundation. */
  get built(): { min: Vec3; max: Vec3 } {
    return this.analysis.piece.tight;
  }
  /** The size of its space in meters. */
  get size(): Size {
    const { min, max } = this.space,
      [width, height, length] = max.map((v, i) => v - min[i]);
    return { width, length, height };
  }
  /** The thickness of the floor that its machines need below them, if it has none. It is 0 if it has one. */
  get floorBelow(): number {
    return this.analysis.piece.slab;
  }
  /** The height of the top of its upper floor, or nothing if it has only one floor. */
  get upperFloor(): number | undefined {
    return upperFloor(this.whole);
  }
  /** Its buildings in groups, for a list: the name, how many, the layer, and if this package only guesses their shape. */
  countBuildings() {
    return countBuildings(this.whole);
  }

  /** The buildings that stick out of a designer. Its middle is the middle of the factory's space, and its floor is at the height 0. */
  outside(designer: DesignerName | Vec3): Building[] {
    const [width, length, height] = sizeOf(designer).map((n) => n * TILE),
      sticksOut = (v: number, size: number) => Math.abs(v) > size / 2 + SLACK;
    return this.flat.buildings.filter((b) => {
      const [low, high] = heightsOf(b);
      return low < -SLACK || high > height + SLACK || outlineOf(b).some(([x, , z]) => sticksOut(x, width) || sticksOut(z, length));
    });
  }
  /**
   * The factory as plain data, without classes: all buildings, also those of its parts. A factory without a designer gets the smallest one that is large
   * enough, or as many foundations as it needs.
   */
  toData(): FactoryData {
    return { ...this.whole, buildings: this.whole.buildings.map(plain) };
  }
  /**
   * The same data, with the buildings as objects.
   * @internal
   */
  get whole(): FactoryData {
    return (this.known.whole ??= this.dataOf(this.flat.buildings));
  }
  /**
   * The two files of a blueprint for the game. With a designer, it throws a FitError if something sticks out of it, and the error has a list of that. Without
   * one, the factory can have any size. original is the .sbp file that the factory is from: what this library does not know stays as it is there.
   */
  writeBlueprint({ designer, original }: WriteOptions = {}): BlueprintFiles {
    const data = this.toData();
    if (designer === undefined) return writeBlueprint(data, original);
    const outside = this.outside(designer);
    if (outside.length) {
      const [width, length, height] = sizeOf(designer).map((n) => n * TILE);
      throw new FitError(
        `${outside.length === 1 ? "1 building does" : `${outside.length} buildings do`} not fit in the ${typeof designer === "string" ? `Blueprint Designer ${designer}` : "designer"}: ${width} × ${length} × ${height} m (width × length × height).`,
        outside,
      );
    }
    return writeBlueprint({ ...data, designer: [...sizeOf(designer)] }, original);
  }

  private dataOf(buildings: readonly Building[]): FactoryData {
    const { name, description, color, icon, costKeys: cost, gameBuild } = this;
    return { name, description, color, icon, designer: this.designerFor(buildings), cost, buildings: [...buildings], gameBuild };
  }
  /** The designer of its file, or the smallest one that all buildings fit in. If none is large enough, it has as many foundations as they need. */
  private designerFor(buildings: readonly Building[]): Vec3 {
    if (this.designer && !this.parts.length) return this.designer;
    const points = buildings.flatMap((b) => outlineOf(b)),
      [x, z] = [0, 2].map((k) => points.reduce((most, p) => Math.max(most, Math.abs(p[k])), 0) * 2),
      y = buildings.reduce((most, b) => Math.max(most, heightsOf(b)[1]), 0),
      need = [x, z, y].map((v) => Math.ceil((v - SLACK) / TILE));
    return Object.values(SIZES).find((size) => need.every((n, i) => n <= size[i])) ?? (need.map((n) => Math.max(1, n)) as Vec3);
  }
}
