// What the Space Elevator needs for each phase of Project Assembly: https://satisfactory.wiki.gg/wiki/Space_Elevator
// These are the numbers of a normal game. A person can choose another cost for a new game.

import { Item } from "./item.js";
import type { ItemList } from "./recipe.js";

const PHASES: { name: string; needs: [item: string, count: number][] }[] = [
  { name: "Distribution Platform", needs: [["Desc_SpaceElevatorPart_1", 50]] },
  {
    name: "Construction Dock",
    needs: [
      ["Desc_SpaceElevatorPart_1", 1000],
      ["Desc_SpaceElevatorPart_2", 1000],
      ["Desc_SpaceElevatorPart_3", 100],
    ],
  },
  {
    name: "Main Body",
    needs: [
      ["Desc_SpaceElevatorPart_2", 2500],
      ["Desc_SpaceElevatorPart_4", 500],
      ["Desc_SpaceElevatorPart_5", 100],
    ],
  },
  {
    name: "Propulsion",
    needs: [
      ["Desc_SpaceElevatorPart_7", 500],
      ["Desc_SpaceElevatorPart_6", 500],
      ["Desc_SpaceElevatorPart_8", 250],
      ["Desc_SpaceElevatorPart_9", 100],
    ],
  },
  {
    name: "Assembly",
    needs: [
      ["Desc_SpaceElevatorPart_9", 1000],
      ["Desc_SpaceElevatorPart_10", 1000],
      ["Desc_SpaceElevatorPart_12", 256],
      ["Desc_SpaceElevatorPart_11", 200],
    ],
  },
];

/** A phase of Project Assembly: the Project Parts that the Space Elevator needs. */
export class Phase {
  /** The phases in their order. `Phase.all[0]` is Phase 1. */
  static readonly all: readonly Phase[] = PHASES.map(({ name, needs }, i) => new Phase(i + 1, name, needs.map(([key, count]) => [Item.of(key), count]))); // prettier-ignore

  private constructor(
    /** From 1 to 5. */
    readonly number: number,
    readonly name: string,
    /** The Project Parts, and how many of each. */
    readonly needs: Readonly<ItemList>,
  ) {}

  /** How many minutes it takes, if this many of each Project Part come in a minute. The slowest one decides. It is Infinity if one of them does not come. */
  minutesFor(rates: ReadonlyMap<Item, number>): number {
    return Math.max(...this.needs.map(([item, count]) => ((rates.get(item) ?? 0) > 0 ? count / rates.get(item)! : Infinity)));
  }
}
