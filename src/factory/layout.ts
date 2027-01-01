// Where the belts and the pipes of a factory go, for those who draw it or put copies of it together. Each part is worked out one time.
import { clashes, linesIn, type Clash, type Lines } from "./clashes.js";
import type { Item } from "../items/item.js";
import { flowsOf, itemsOf, lanesOf, type Lane } from "../production/lanes.js";
import { flowsFrom, type Flow } from "../production/numbers.js";
import type { FactoryPort, Piece } from "../production/piece.js";
import { platesOf, type Plate } from "../production/plates.js";
import { throughOf, type Through } from "../production/through.js";
import type { Tap } from "./stack.js";
import { pipeRuns, type PipeRun } from "../production/ways.js";
import type { Factory } from "./factory.js";

/** Where the belts and the pipes of a factory go: its lanes, the ways through it, and what stands in something else. All ids are those of the buildings of `factory.flat`. */
export class Layout {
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
  private get piece(): Piece {
    return this.factory.analysis.piece;
  }

  /** The belts and the pipes that go straight through the factory, one for each opening. */
  get lanes(): Lane[] {
    return this.once("lanes", () => lanesOf(this.data, this.factory.ports));
  }
  /** The lanes of other openings than those that the analysis finds, such as with names of your own. Their end is what counts. */
  lanesAt(ports: FactoryPort[]): Lane[] {
    return lanesOf(this.data, ports);
  }
  /** Where a pipe can go through the factory to the next row or floor, by the id of its opening. */
  get through(): Map<string, Through> {
    return this.once("through", () => throughOf(this.data, this.factory.ports));
  }
  /**
   * The parts of each pipe of a lane, in the direction of the fluid, by the id of the pipe. In a stack, a pipe can also join the copies inside, and then
   * some pipes go the other way. taps are the places where that is (Stack.taps). There is no answer for pipes in a loop.
   */
  pipeRuns(lane: Lane, taps: Tap[], itemAt: (port: FactoryPort) => Item | undefined = () => undefined): Map<string, PipeRun[]> | undefined {
    return pipeRuns(this.data, lane, new Map([...this.flowsWith(itemAt)].map(([id, { perMinute }]) => [id, perMinute])), taps);
  }
  /**
   * The flows if other items come in: itemAt tells which one at each opening. The file does not say that for a machine with more than one belt, thus
   * `analysis` takes the first item of each opening. Without an answer of itemAt, the belts of such a machine are not in the list.
   */
  flowsWith(itemAt: (port: FactoryPort) => Item | undefined): Map<string, Flow> {
    const items = new Map(this.factory.ports.map((port) => [port.id, itemAt(port)?.key])),
      at = (port: FactoryPort) => items.get(port.id);
    return this.once(`flows ${JSON.stringify([...items.values()])}`, () => flowsFrom(this.data, itemsOf(this.data, at, this.piece), flowsOf(this.data, at, this.piece)));
  }
  /** Where its belts, lifts, pipes, splitters and junctions are. Put lines of your own beside them, and `clashes` finds if they fit. */
  get lines(): Lines {
    return this.once("lines", () => linesIn(this.data.buildings));
  }
  /** Belts, lifts and pipes that stand in each other, so that nobody can build them. */
  get clashes(): Clash[] {
    return this.once("clashes", () => clashes(this.lines));
  }
  /** The numbers as plates for a model. */
  get plates(): Plate[] {
    return this.once("plates", () => platesOf(this.data, this.factory.analysis.numbers));
  }
}
