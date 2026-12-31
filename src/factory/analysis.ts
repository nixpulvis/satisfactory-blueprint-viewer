// The results for one factory. Each part is worked out when somebody asks for it the first time, and then it stays.
import { describeBuilding, type About } from "../blueprint/describe.js";
import type { Building } from "../blueprint/read.js";
import { clashes, linesIn, type Clash } from "../plan/clashes.js";
import { pieceOf } from "../plan/items.js";
import { flowsOf, lanesOf, type Lane } from "../plan/lanes.js";
import { mostSpeed, numbersOf, type Numbers } from "../plan/numbers.js";
import type { MachineGroup, Piece, Port } from "../plan/piece.js";
import { platesOf, type Plate } from "../plan/plates.js";
import { routesOf, type Route } from "../plan/routes.js";
import { throughOf, type Through } from "../plan/through.js";
import type { Work } from "../plan/works.js";
import type { Factory } from "./factory.js";

/** The buildings that power lines join with each other, and their power in MW, on average. */
export interface Grid {
  /** The ids of the buildings. */
  buildings: string[];
  consumption: number;
  production: number;
}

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
    return this.factory.toBlueprint();
  }
  private get numbers(): Numbers {
    return this.once("numbers", () => numbersOf(this.blueprint, this.piece));
  }

  /** What a Stack and the solver need to know about the factory. */
  get piece(): Piece {
    return this.once("piece", () => pieceOf(this.blueprint));
  }
  /** Items or m³ in a minute: above 0 is what it makes, and below 0 is what it needs. What it uses itself does not count. */
  get net(): Record<string, number> {
    return this.piece.net;
  }
  /** The openings where belts and pipes come in and go out. */
  get ports(): Port[] {
    return this.piece.ports;
  }
  /** The machines, in groups with the same recipe, clock speed and efficiency. */
  get machines(): MachineGroup[] {
    return this.piece.machines;
  }
  /** What each building takes, makes and needs, and its efficiency, by its id. */
  get works(): Map<string, Work> {
    return this.piece.works;
  }
  /** What each belt, lift and pipe carries, by its id. */
  get flows(): Numbers["flows"] {
    return this.numbers.flows;
  }
  /**
   * How much goes through each belt, lift and pipe in a minute, by its id. In a pipe, a number below 0 goes against its path. itemAt tells which item
   * comes in at an opening. The file does not say that for a machine with more than one belt, thus flows can be without the belts of such a machine.
   */
  ratesWith(itemAt: (port: Port) => string | undefined = () => undefined): Map<string, number> {
    const items = new Map(this.ports.map((port) => [port.id, itemAt(port)]));
    return this.once(`rates ${JSON.stringify([...items.values()])}`, () => flowsOf(this.blueprint, (port) => items.get(port.id)));
  }
  /** What comes in and goes out at each place of a splitter, a merger, a junction, a container or a sink, by its id. */
  get branches(): Numbers["branches"] {
    return this.numbers.branches;
  }
  /** In MW: what it needs on average, the most that it needs at once, and what its generators make. */
  get power(): Numbers["power"] {
    return this.numbers.power;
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
    return this.once("lanes", () => lanesOf(this.blueprint, this.ports));
  }
  /** The lanes of other openings than those that the analysis finds, such as with names of your own. Their end is what counts. */
  lanesAt(ports: Port[]): Lane[] {
    return lanesOf(this.blueprint, ports);
  }
  /** Where a pipe can go through the factory to the next row or floor, by the id of its opening. */
  get through(): Map<string, Through> {
    return this.once("through", () => throughOf(this.blueprint, this.ports));
  }
  /** The numbers as plates for a model. */
  get plates(): Plate[] {
    return this.once("plates", () => platesOf(this.blueprint, this.numbers));
  }
  /** Belts, lifts and pipes that stand in each other, so that nobody can build them. */
  get clashes(): Clash[] {
    return this.once("clashes", () => clashes(linesIn(this.blueprint.buildings)));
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
  describe(building: Building): About {
    return describeBuilding(building, this.blueprint, this.numbers);
  }
}
