// The results for one factory. Each part is worked out when somebody asks for it the first time, and then it stays.
import { describeBuilding, type About } from "../blueprint/describe.js";
import { idleBelts } from "../blueprint/idle.js";
import type { BuildingData } from "../blueprint/read.js";
import { clashes, linesIn, type Clash, type Lines } from "../plan/clashes.js";
import { Item } from "../plan/item.js";
import { pieceOf } from "../plan/items.js";
import { flowsOf, itemsOf, lanesOf, type Branch, type Lane } from "../plan/lanes.js";
import { flowsFrom, mostSpeed, numbersOf, type Flow, type Numbers } from "../plan/numbers.js";
import { mostPower, piecePower, pieceShards, type FactoryPort, type Piece } from "../plan/piece.js";
import { platesOf, type Plate } from "../plan/plates.js";
import { routesOf, type Route } from "../plan/routes.js";
import { throughOf, type Through } from "../plan/through.js";
import type { Machine } from "./building.js";
import type { Tap } from "./stack.js";
import { pipeRuns, type PipeRun } from "../plan/ways.js";
import type { Work } from "../plan/works.js";
import type { Factory } from "./factory.js";

/** The buildings that power lines join with each other, and their power in MW, on average. */
export interface Grid {
  /** The ids of the buildings. */
  buildings: string[];
  consumption: number;
  production: number;
}

/** In MW, at one speed. */
export interface Power {
  /** What it needs on average. A machine that waits needs less. */
  consumption: number;
  /** The most that it needs at once. */
  maxConsumption: number;
  /** What its generators make. */
  production: number;
}
/** The machines that do the same. */
export interface MachineGroup {
  /** One of them. It has the recipe, the fuel or the item, the clock speed and the Somersloops of all. */
  machine: Machine;
  count: number;
  /** The part of the time that they work. It is below 1 if they wait for parts, or if their product has no place to go. */
  efficiency: number;
}

const itemMap = (rates: Record<string, number>) => new Map(Object.entries(rates).map(([key, rate]) => [Item.of(key), rate]));

/** What a factory does: its flows, its efficiency, its power, and what is wrong. The ids are those of the buildings of factory.flat. */
export class Analysis {
  private readonly known = new Map<string, unknown>();

  constructor(readonly factory: Factory) {}

  /** Work something out only one time. */
  private once<T>(name: string, find: () => T): T {
    if (!this.known.has(name)) this.known.set(name, find());
    return this.known.get(name) as T;
  }
  private get blueprint() {
    return this.factory.whole;
  }
  private get numbers(): Numbers {
    return this.once("numbers", () => numbersOf(this.blueprint, this.piece));
  }

  /** @internal What the other parts of this package start from. */
  get piece(): Piece {
    return this.once("piece", () => pieceOf(this.blueprint));
  }
  /** Items or m³ in a minute: above 0 is what it makes, and below 0 is what it needs. What it uses itself does not count. */
  get net(): Map<Item, number> {
    return this.once("net", () => itemMap(this.piece.net));
  }
  /** What its own machines send to its AWESOME Sinks in a minute. */
  get sunk(): Map<Item, number> {
    return this.once("sunk", () => itemMap(this.piece.sunk));
  }
  /** The machines that do something, in groups with the same recipe, clock speed and efficiency. */
  get machines(): MachineGroup[] {
    return this.once("machines", () => {
      const byId = new Map(this.factory.flat.machines.map((machine) => [machine.id, machine]));
      return this.piece.machines.map(({ first, count, efficiency }) => ({ machine: byId.get(first)!, count, efficiency }));
    });
  }
  /** What each building takes, makes and needs, and its efficiency, by its id. */
  get works(): Map<string, Work> {
    return this.piece.works;
  }
  /** What each belt, lift and pipe carries, by its id. */
  get flows(): Map<string, Flow> {
    return this.numbers.flows;
  }
  /**
   * The flows if other items come in: itemAt tells which one at each opening. The file does not say that for a machine with more than one belt, thus
   * flows takes the first item of each opening. Without an answer of itemAt, the belts of such a machine are not in the list.
   */
  flowsWith(itemAt: (port: FactoryPort) => Item | undefined): Map<string, Flow> {
    const items = new Map(this.factory.ports.map((port) => [port.id, itemAt(port)?.key])),
      at = (port: FactoryPort) => items.get(port.id);
    return this.once(`flows ${JSON.stringify([...items.values()])}`, () =>
      flowsFrom(this.blueprint, itemsOf(this.blueprint, at, this.piece), flowsOf(this.blueprint, at, this.piece)),
    );
  }
  /** What comes in and goes out at each place of a splitter, a merger, a junction, a container or a sink, by its id. */
  get branches(): Map<string, Branch[]> {
    return this.numbers.branches;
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
  /** The Power Shards that all its machines need. speed is how fast it runs: 1 is as now. */
  powerShards(speed = 1): number {
    return pieceShards(this.piece, speed);
  }
  /** What a person should know, such as a belt that is too slow or a machine that waits. */
  get notes(): string[] {
    return this.numbers.notes;
  }
  /** Which machine brings items to which, through all belts, splitters and pipes between them. */
  get routes(): Route[] {
    return this.once("routes", () => routesOf(this.blueprint, this.piece));
  }
  /** The belts and the pipes that go straight through the factory, one for each opening. */
  get lanes(): Lane[] {
    return this.once("lanes", () => lanesOf(this.blueprint, this.factory.ports));
  }
  /** The lanes of other openings than those that the analysis finds, such as with names of your own. Their end is what counts. */
  lanesAt(ports: FactoryPort[]): Lane[] {
    return lanesOf(this.blueprint, ports);
  }
  /** Where a pipe can go through the factory to the next row or floor, by the id of its opening. */
  get through(): Map<string, Through> {
    return this.once("through", () => throughOf(this.blueprint, this.factory.ports));
  }
  /**
   * The parts of each pipe of a lane, in the direction of the fluid, by the id of the pipe. In a stack, a pipe can also join the copies inside, and then
   * some pipes go the other way. taps are the places where that is (Stack.taps). There is no answer for pipes in a loop.
   */
  pipeRuns(lane: Lane, taps: Tap[], itemAt: (port: FactoryPort) => Item | undefined = () => undefined): Map<string, PipeRun[]> | undefined {
    return pipeRuns(this.blueprint, lane, new Map([...this.flowsWith(itemAt)].map(([id, { perMinute }]) => [id, perMinute])), taps);
  }
  /** The ids of the belts, the lifts, the splitters and the mergers that never carry an item, because of the recipes of the machines. */
  get idle(): Set<string> {
    return this.once("idle", () => idleBelts(this.blueprint.buildings));
  }
  /** The numbers as plates for a model. */
  get plates(): Plate[] {
    return this.once("plates", () => platesOf(this.blueprint, this.numbers));
  }
  /** Where its belts, lifts, pipes, splitters and junctions are. Put lines of your own beside them, and `clashes` of `satisfactory-engine/plan` finds if they fit. */
  get lines(): Lines {
    return this.once("lines", () => linesIn(this.blueprint.buildings));
  }
  /** Belts, lifts and pipes that stand in each other, so that nobody can build them. */
  get clashes(): Clash[] {
    return this.once("clashes", () => clashes(this.lines));
  }
  /** How much faster than now all of it can run together, until a machine is at 250% or the fastest belt is full. */
  get mostSpeed(): number {
    return this.once("mostSpeed", () => mostSpeed(this.blueprint, this.numbers));
  }
  /** The power grids. A building without a power line is alone in its grid. */
  get grids(): Grid[] {
    return this.once("grids", () =>
      this.factory.flat.power.groups.map((group) => {
        const works = group.flatMap(({ id }) => this.works.get(id) ?? []);
        return {
          buildings: group.map(({ id }) => id),
          consumption: works.reduce((sum, w) => sum + w.consumption, 0),
          production: works.reduce((sum, w) => sum + w.production, 0),
        };
      }),
    );
  }

  /** What the game says about a building, and what it does here. */
  describe(building: BuildingData): About {
    return describeBuilding(building, this.blueprint, this.numbers);
  }
}
