// The lane of an input the other way round. A splitter has only one input, thus a row can take its items at its other end only if a person
// turns the splitters of the lane and builds its belts again in the other direction.
import { placed, type Blueprint, type Building } from "../blueprint/read.js";
import type { Vec3 } from "../model/index.js";
import { isLine } from "./joined.js";
import type { Lane } from "./lanes.js";
import type { Piece } from "./piece.js";

const SAME = 0.05;

/** If the items of an input can come in at the other end: only belts and usual splitters, straight from one side of the blueprint to the other. */
export function canTurn({ buildings }: Blueprint, { min, max }: Pick<Piece, "min" | "max">, { port, at, next, lines, joints }: Lane): boolean {
  if (port.out || port.pipe || !next || !joints.size) return false;
  const other = [min[0] + max[0] - at[0], at[1], at[2]];
  return (
    [min[0], max[0]].some((x) => Math.abs(at[0] - x) < SAME) &&
    next.every((v, i) => Math.abs(v - other[i]) < SAME) &&
    buildings.every((b) => (!lines.has(b.id) || b.type.startsWith("ConveyorBelt")) && (!joints.has(b.id) || b.type === "ConveyorAttachmentSplitter"))
  );
}

/** The same place at a building that has been turned around. */
const OTHER: Record<string, string> = {
  ConveyorAny0: "ConveyorAny1",
  ConveyorAny1: "ConveyorAny0",
  Input1: "Output1",
  Output1: "Input1",
  Output2: "Output3",
  Output3: "Output2",
};
function turned(b: Building): Building {
  const [x, y, z, w] = b.rotation;
  // Half a turn about its own height.
  if (!isLine(b)) return { ...b, rotation: [-z, w, x, -y] };
  const end = b.path!.at(-1)!;
  return { ...b, position: placed(b, end), path: b.path!.map((p) => p.map((v, i) => v - end[i]) as Vec3).reverse(), spline: undefined };
}
/**
 * The blueprint with these lanes the other way round. All ids stay the same.
 * @deprecated Use `withTurnedLanes` of a `Factory`.
 */
export function turnLanes(blueprint: Blueprint, lanes: Pick<Lane, "lines" | "joints">[]): Blueprint {
  const own = new Set(lanes.flatMap(({ lines, joints }) => [...lines, ...joints])),
    nameAt = (id: string, name: string) => (own.has(id) ? OTHER[name] : name);
  return {
    ...blueprint,
    buildings: blueprint.buildings.map((b) => ({
      ...(own.has(b.id) ? turned(b) : b),
      ends: b.ends?.map((e) => ({ ...e, name: nameAt(b.id, e.name), ...(e.to && { to: [e.to[0], nameAt(...e.to)] as [string, string] }) })),
    })),
  };
}
