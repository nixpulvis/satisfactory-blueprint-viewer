// Says how to build the lines in front of a stack in the game.
import type { Feed, Opening, Stack } from "./stack.js";

const count = (n: number, what: string) => `${n} ${what}${n === 1 ? "" : "s"}`;
const meters = (n: number) => `${+n.toFixed(1)} m`;

/** What one line needs, such as "3 splitters, 4 m above the openings, with a 4 m lift down to each row". */
export function wiringOf({ port, line }: Pick<Feed<Opening>, "port" | "line">, floorHeight: number): string {
  if (!line) return "";
  const part = port.pipe ? "junction" : port.out ? "merger" : "splitter",
    lift = port.pipe ? "pipe" : "lift",
    { raise, aside, rows, up, beside } = line;
  return [
    count(rows - 1, part),
    raise ? `${meters(raise)} above the openings, with a ${lift} of ${meters(raise)} ${port.out ? "up from" : "down to"} each row` : "level with the openings",
    ...(aside ? [`${meters(aside)} to the side of them`] : []),
    ...(up ? [`and ${count(up, lift)} of ${meters(floorHeight)} from floor to floor${beside ? `, ${meters(beside)} to the side` : ""}`] : []),
  ].join(", ");
}

/** The steps for all lines in front of a stack. Without such lines, there are none. */
export function wiringSteps(stack: Pick<Stack<Opening>, "feeds" | "rows" | "floors">): string[] {
  const lines = stack.feeds.flatMap((f) => (f.line ? [{ ...f.line, pipe: f.port.pipe }] : []));
  if (!lines.length) return [];
  const belts = lines.some((l) => !l.pipe),
    pipes = lines.some((l) => l.pipe),
    part = [belts && "a splitter for an input or a merger for an output", pipes && "a junction for a pipe"].filter(Boolean).join(", and "),
    up = lines.some((l) => l.up);
  return [
    "Make the floor 8 m longer in front of the openings.",
    `Build one line at a time. Put ${part} in front of each ${stack.rows > 1 ? "row" : "floor"}, with its middle 4 m from the blueprints. The last one needs none, because the line ends there.`,
    ...(lines.some((l) => l.raise && !l.pipe) ? ["If the line is above the openings, start with the lift at the opening, and put the splitter or the merger on its end."] : []),
    ...(stack.rows > 1 ? ["Join them along the rows."] : []),
    ...(up
      ? [
          `${stack.rows > 1 ? "At the last row, go" : "Go"} up to the next floor on the side away from the blueprints${stack.rows > 1 ? ", and back along its rows" : ""}.` +
            (stack.floors > 2 ? " The next way up is beside this one, so that no two are in one place." : ""),
        ]
      : []),
  ];
}
