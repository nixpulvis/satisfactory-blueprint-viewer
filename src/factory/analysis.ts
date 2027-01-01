// What one factory does. Each part is worked out when somebody asks for it the first time, and then it stays.
import { describeBuilding, type About } from "./describe.js";
import { idleBelts } from "./idle.js";
import type { BuildingData } from "./building-data.js";
import { Item, ItemMap } from "../items/item.js";
import { pieceOf } from "../production/openings.js";
import type { Branch as BranchIds } from "../production/lanes.js";
import { mostSpeed, numbersOf, type Flow, type Numbers } from "../production/numbers.js";
import { mostPower, piecePower, pieceShards, type Piece } from "../production/piece.js";
import type { ProblemKind } from "../production/problems.js";
import { routesOf } from "../production/routes.js";
import type { Building, Machine } from "./building.js";
import type { Factory } from "./factory.js";

/** Something that a person should know, such as a belt that is too slow or a machine that waits. */
export interface Problem {
  kind: ProblemKind;
  /** The problem as a sentence, for a person. */
  text: string;
  /** The buildings that have it. */
  buildings: Building[];
  /** The items that it is about. It is empty for a machine without a recipe or a fuel. */
  items: Item[];
}
/** What one building does in a factory. */
export interface BuildingAnalysis {
  /** What it takes and makes in a minute, with its clock speed and its efficiency. For an AWESOME Sink, in has the items that come on a belt of their own. */
  in: ItemMap;
  out: ItemMap;
  /** The part of the time that it works, from 0 to 1. It is 0 for a machine that stands still, or that has no recipe. */
  efficiency: number;
  /** The power in MW, on average: what it needs, and what a generator makes. */
  consumption: number;
  production: number;
  /** What a belt, a lift or a pipe carries. Other buildings have none, and neither has a line if the machines do not tell. */
  flow?: Flow;
  /** What comes in and goes out at each place of a splitter, a merger, a junction, a container or a sink. Other buildings have none. */
  branches: Branch[];
  /** The problems of the factory that are about this building. */
  problems: Problem[];
}
/** The flow at one place where a belt or a pipe joins a building. */
export interface Branch extends Omit<BranchIds, "to"> {
  /** The building where the belts or the pipes come from or lead to. Without it, they leave the factory. */
  to?: Building;
}
/** The route of an item from one machine to another. Belts, splitters, junctions and containers only pass items on, so a route does not list them. */
export interface Route {
  /** The machine that makes it. Without one, it comes from outside the factory. */
  from?: Building;
  /** The machine or the AWESOME Sink that takes it. Without one, it leaves the factory. */
  to?: Building;
  item: Item;
}
/** A group of buildings that power lines connect, with their average power in MW. */
export interface Grid {
  buildings: Building[];
  consumption: number;
  production: number;
}

/** The power that a factory consumes and produces, in MW. */
export interface Power {
  /** What it needs on average. A machine that waits needs less. */
  consumption: number;
  /** The most that it needs at once. */
  maxConsumption: number;
  /** What its generators make. */
  production: number;
}
/** A group of machines with the same recipe, settings and efficiency. */
export interface MachineGroup {
  /** One of them. It has the recipe, the fuel or the item, the clock speed and the Somersloops of all. */
  machine: Machine;
  count: number;
  /** The part of the time that they work. It is below 1 if they wait for parts, or if their product has no place to go. */
  efficiency: number;
}

/** What a factory does: what goes in and out, what each building does, the power and the problems. All buildings in it are those of `factory.flat`. */
export class Analysis {
  private readonly known = new Map<string, unknown>();

  constructor(readonly factory: Factory) {}

  /** Work something out only one time. */
  private once<T>(name: string, find: () => T): T {
    if (!this.known.has(name)) this.known.set(name, find());
    return this.known.get(name) as T;
  }
  private get data() {
    return this.factory.whole;
  }
  /** The buildings by their ids. */
  private get byId(): ReadonlyMap<string, Building> {
    return this.once("byId", () => new Map(this.factory.flat.buildings.map((b) => [b.id, b])));
  }
  private buildingsOf(ids: Iterable<string>): Building[] {
    return [...ids].map((id) => this.byId.get(id)!);
  }

  /** @internal What the other parts of this package start from. */
  get numbers(): Numbers {
    return this.once("numbers", () => numbersOf(this.data, this.piece));
  }
  /** @internal What `numbers` starts from, without the flows. */
  get piece(): Piece {
    return this.once("piece", () => pieceOf(this.data));
  }

  /** What goes in and out in a minute: above 0 is what the factory makes, and below 0 is what it needs. What it uses itself does not count. */
  get net(): ItemMap {
    return this.once("net", () => ItemMap.from(this.piece.net));
  }
  /** What its own machines send to its AWESOME Sinks in a minute. */
  get sunk(): ItemMap {
    return this.once("sunk", () => ItemMap.from(this.piece.sunk));
  }
  /** What is wrong, such as a belt that is too slow, or a machine that stops because nothing brings what it needs. */
  get problems(): Problem[] {
    return this.once("problems", () =>
      this.numbers.problems.map(({ kind, text, buildings, items }) => ({ kind, text, buildings: this.buildingsOf(buildings), items: items.map(Item.of) })),
    );
  }

  /** What one building does, such as what a machine makes or what a belt carries. It throws an error if the building is not in the factory. */
  of(building: Pick<BuildingData, "id">): BuildingAnalysis {
    const { id } = building;
    return this.once(`of ${id}`, () => {
      const own = this.byId.get(id);
      if (!own) throw new Error(`${id} is not in this factory. If it is in a part of the factory, take it from factory.flat.`);
      const work = this.piece.works.get(id),
        branches = (this.numbers.branches.get(id) ?? []).map(({ to, ...branch }): Branch => ({ ...branch, ...(to !== undefined && { to: this.byId.get(to) }) })),
        taken = new ItemMap(work?.in);
      if (own.type === "ResourceSink")
        for (const { out, items, perMinute } of branches) if (!out && perMinute && items.length === 1) taken.set(items[0], (taken.get(items[0]) ?? 0) + perMinute);
      return {
        in: taken,
        out: new ItemMap(work?.out),
        efficiency: work?.efficiency ?? 0,
        consumption: work?.consumption ?? 0,
        production: work?.production ?? 0,
        flow: this.numbers.flows.get(id),
        branches,
        problems: this.problems.filter((p) => p.buildings.includes(own)),
      };
    });
  }
  /** The machines in groups with the same recipe, clock speed and efficiency. */
  get machines(): MachineGroup[] {
    return this.once("machines", () => this.piece.machines.map(({ first, count, efficiency }) => ({ machine: this.byId.get(first) as Machine, count, efficiency })));
  }
  /** Which machine brings items to which, through all belts, splitters and pipes between them. The rules of Smart Splitters do not count. */
  get routes(): Route[] {
    return this.once("routes", () =>
      routesOf(this.data, this.piece).map(({ from, to, item }) => ({
        ...(from !== undefined && { from: this.byId.get(from) }),
        ...(to !== undefined && { to: this.byId.get(to) }),
        item,
      })),
    );
  }
  /** The belts, the lifts, the splitters and the mergers that never carry an item, because of the recipes of the machines. */
  get idle(): Building[] {
    return this.once("idle", () => this.buildingsOf(idleBelts(this.data.buildings)));
  }
  /** What the game says about a building, and what it does here, as text to show. */
  describe(building: BuildingData): About {
    return describeBuilding(building, this.data, this.numbers);
  }

  /** In MW: what it needs on average, the most that it needs at once, and what its generators make. */
  get power(): Power {
    return this.powerAt(1);
  }
  /** Its power if all of it runs at another speed: 2 is twice as fast as now, and 0 is not at all. */
  powerAt(speed: number): Power {
    const { piece } = this;
    return { consumption: piecePower(piece, speed), maxConsumption: mostPower(piece, speed), production: piece.production * speed };
  }
  /** The power grids. A building without a power line is alone in its grid. */
  get grids(): Grid[] {
    return this.once("grids", () =>
      this.factory.flat.power.groups.map((group) => {
        const buildings = this.buildingsOf(group.map(({ id }) => id)),
          works = buildings.map((b) => this.of(b));
        return {
          buildings,
          consumption: works.reduce((sum, w) => sum + w.consumption, 0),
          production: works.reduce((sum, w) => sum + w.production, 0),
        };
      }),
    );
  }

  /**
   * How much faster than now all of it can run together, until a machine is at 250% or a belt or a pipe is full. belt and pipe are the marks of the fastest ones
   * that the player has. Without them, those are the fastest ones of the game.
   */
  mostSpeed({ belt, pipe }: { belt?: number; pipe?: number } = {}): number {
    return this.once(`mostSpeed ${belt} ${pipe}`, () => mostSpeed(this.data, this.numbers, { belt, pipe }));
  }
  /** The Power Shards that all its machines need. speed is how fast it runs: 1 is as now. */
  powerShards(speed = 1): number {
    return pieceShards(this.piece, speed);
  }
}
