// What the Space Elevator needs for each phase of Project Assembly: https://satisfactory.wiki.gg/wiki/Space_Elevator
// These are the numbers of a normal game. A person can choose another cost for a new game.

export interface Phase {
  name: string;
  /** The Project Parts, and how many of each. */
  needs: [item: string, count: number][];
}
/** The phases of Project Assembly, in their order. PHASES[0] is Phase 1. */
export const PHASES: readonly Phase[] = [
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
/** How many minutes a phase takes, if this many of each Project Part come in a minute. The slowest one decides. It is Infinity if one of them does not come. */
export const minutesFor = ({ needs }: Phase, rates: Record<string, number>): number =>
  Math.max(...needs.map(([item, count]) => (rates[item] > 0 ? count / rates[item] : Infinity)));
