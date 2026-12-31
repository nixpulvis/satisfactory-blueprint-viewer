// Which item each opening of a blueprint is for. The file does not say it for a machine with more than one belt, but the marks of the belts do:
// the item that needs a fast belt goes where the player built one.
import { markOf } from "../blueprint/marks.js";
import type { Blueprint } from "../blueprint/read.js";
import { flowsOf, lanesOf } from "./lanes.js";
import { readPiece, type Piece, type Port } from "./piece.js";
import { markFor } from "./recipes.js";
import { canTurn } from "./turned.js";

/** The most ways to try. A machine has four belts at most, which is 24 ways. */
const MOST = 120;

/**
 * What a blueprint needs and makes, and where. The first item of each opening is the one that its belts are made for.
 * @deprecated Use `Factory.fromBlueprint(blueprint).analysis.piece`.
 */
export function pieceOf(blueprint: Blueprint): Piece {
  const piece = readPiece(blueprint),
    first = new Map<string, string | undefined>(piece.ports.map((p) => [p.id, p.items[0]])),
    marks = new Map(blueprint.buildings.map((b) => [b.id, markOf(b)])),
    /** How many belts or pipes are too slow for what they carry. */
    slow = (items: Map<string, string | undefined>, pipe: boolean) =>
      [...flowsOf(blueprint, (port) => items.get(port.id), piece)].filter(([id, v]) => {
        const need = markFor(Math.abs(v), pipe);
        return /^Pipeline/.test(typeOf.get(id)!) === pipe && (!need || need > marks.get(id)!);
      }).length,
    typeOf = new Map(blueprint.buildings.map((b) => [b.id, b.type]));
  for (const pipe of [false, true]) {
    const open = piece.ports.filter((p) => p.pipe === pipe && p.items.length > 1);
    if (!open.length) continue;
    const [best] = waysOf(open)
      .map((way) => ({ way, slow: slow(new Map([...first, ...way]), pipe) }))
      .reduce<{ way: Map<string, string>; slow: number }[]>(([a], b) => [a && a.slow <= b.slow ? a : b], []);
    for (const [id, item] of best.way) first.set(id, item);
  }
  const turns = new Set(lanesOf(blueprint, piece.ports).flatMap((lane) => (canTurn(blueprint, piece, lane) ? [lane.port.id] : [])));
  return {
    ...piece,
    ports: piece.ports.map((p) => ({
      ...p,
      items: [...p.items].sort((a, b) => +(b === first.get(p.id)) - +(a === first.get(p.id))),
      ...(turns.has(p.id) && { turns: true }),
    })),
  };
}

/** The ways to give each opening one of its items. No two in the same direction have the same one, if there are enough. */
function waysOf(ports: Port[]): Map<string, string>[] {
  let ways: Map<string, string>[] = [new Map()];
  for (const port of ports) {
    const others = ports.filter((p) => p.out === port.out);
    ways = ways.flatMap((way) => {
      const taken = others.map((p) => way.get(p.id)),
        left = port.items.filter((i) => !taken.includes(i));
      return (left.length ? left : port.items.slice(0, 1)).map((item) => new Map([...way, [port.id, item]]));
    });
    ways = ways.slice(0, MOST);
  }
  return ways;
}
