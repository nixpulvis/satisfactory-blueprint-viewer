// Where the copies of a blueprint stand: in a row, or in a stack of rows, columns and floors. From the outside a stack is like one large
// blueprint: each belt and each pipe has one opening, and the lines behind it go to all rows and floors.
import type { Vec2, Vec3 } from "../model/index.js";
import type { Port } from "./piece.js";

/** What a stack needs to know about an opening of a blueprint. */
export type Opening = Pick<Port, "id" | "out" | "pipe" | "at">;
/** What a stack needs to know about a blueprint. A Piece has all of it. */
export interface Stackable<P extends Opening = Port> {
  ports: P[];
  min: Vec3;
  max: Vec3;
}
/** Where a copy stands. The columns are along x of the blueprint, and the rows along z. */
export type Spot = [column: number, row: number, floor: number];

export interface StackOptions {
  copies: number;
  /** The most rows and floors. A stack has fewer if there are not enough copies. The columns follow from the copies. */
  rows?: number;
  floors?: number;
  /** The middle of the first copy on the ground, and its height. */
  at?: Vec3;
  /** Quarter turns. */
  turns?: number;
  /** The row uses its openings at the other end: a blueprint that can send its items both ways. */
  back?: boolean;
  /** From one floor to the next. The usual one is the height of the blueprint, on the height grid of the game. */
  floorHeight?: number;
  /** The openings where each row has a belt or a pipe of its own, because one cannot carry everything. This goes for all openings on the same side. */
  apart?: string[];
}
/** An opening in the world. out is the direction away from the blueprint. */
export interface Gate {
  at: Vec3;
  out: Vec2;
}
/** The lines of one opening in a stack, in the direction in which the items go. */
export interface Feed<P extends Opening = Port> {
  port: P;
  /** share is how much of all goes through this part. */
  parts: { path: Vec3[]; share: number }[];
  /** Where a splitter, a merger or a junction is. */
  joints: Vec3[];
}

/** The first line of a stack is this far from the blueprints, and the others are behind it, each one higher than the one before. */
const FIRST = 2,
  NEXT = 3.5,
  HIGHER = 4,
  BESIDE = 2.5,
  /** The height grid of the game, and the grid of the foundations. */
  STEP = 4,
  FOUNDATION = 8;

const turn = (x: number, z: number, turns: number): Vec2 =>
  [
    [x, z],
    [z, -x],
    [-x, -z],
    [-z, x],
  ][((turns % 4) + 4) % 4] as Vec2;
const between = (a: Vec3, b: Vec3) => ({ min: a.map((v, i) => Math.min(v, b[i])) as Vec3, max: a.map((v, i) => Math.max(v, b[i])) as Vec3 });

/** The side of the blueprint where an opening is. */
function sideOf({ min, max }: Pick<Stackable, "min" | "max">, { at }: Opening, back = false) {
  const x = back ? min[0] + max[0] - at[0] : at[0],
    z = at[2],
    // The nearest side of the blueprint. The sides at the ends of the row come first.
    sides: [number, Vec2][] = [
      [x - min[0], [-1, 0]],
      [max[0] - x, [1, 0]],
      [z - min[2] + 0.5, [0, -1]],
      [max[2] - z + 0.5, [0, 1]],
    ],
    [, out] = sides.reduce((a, b) => (b[0] < a[0] ? b : a));
  return { x, far: x > (min[0] + max[0]) / 2, out };
}
/** If the copies can stand in more than one row. Not if an opening is at the side where the next row is. */
export const canHaveRows = (piece: Stackable<Opening>) => piece.ports.every((port) => !sideOf(piece, port).out[1]);

/** Copies of one blueprint in rows, columns and floors, and the lines that join them. */
export class Stack<P extends Opening = Port> {
  readonly rows: number;
  readonly columns: number;
  readonly floors: number;
  /** The rows of all floors together. The last one can be shorter. */
  readonly lines: number;
  readonly floorHeight: number;
  private readonly copies: number;
  private readonly at: Vec3;
  private readonly turns: number;
  private readonly back: boolean;
  private readonly apart: Set<string>;
  private known?: ReturnType<Stack<P>["plan"]>;

  constructor(
    readonly piece: Stackable<P>,
    { copies, rows = 1, floors = 1, at = [0, 0, 0], turns = 0, back = false, floorHeight, apart = [] }: StackOptions,
  ) {
    const n = Math.max(1, copies),
      upTo = (v: number, most: number) => Math.max(1, Math.min(most, Math.round(v))),
      r = canHaveRows(piece) ? upTo(rows, n) : 1,
      f = upTo(floors, Math.ceil(n / r)),
      sides = new Set(piece.ports.filter((p) => apart.includes(p.id)).map((p) => sideOf(piece, p, back).out.join()));
    this.copies = n;
    this.columns = Math.ceil(n / (r * f));
    this.lines = Math.ceil(n / this.columns);
    this.rows = Math.min(r, this.lines);
    this.floors = Math.ceil(this.lines / r);
    this.floorHeight = floorHeight ?? Math.ceil((piece.max[1] - piece.min[1]) / STEP - 0.01) * STEP;
    this.at = at;
    this.turns = turns;
    this.back = back;
    this.apart = new Set(piece.ports.filter((p) => sides.has(sideOf(piece, p, back).out.join())).map((p) => p.id));
  }

  /** Where a copy stands. The rows fill up one after the other, and then the floors. */
  spot(copy: number): Spot {
    const line = Math.floor(copy / this.columns);
    return [copy % this.columns, line % this.rows, Math.floor(line / this.rows)];
  }
  /** The last copy of a line. */
  private end(line: number) {
    return Math.min(this.copies, (line + 1) * this.columns) - 1;
  }

  /** The place of a point of a copy in the world. */
  toWorld([x, y, z]: Vec3, [column, row, floor]: Spot = [0, 0, 0]): Vec3 {
    const { min, max } = this.piece,
      [a, b] = turn(x - (min[0] + max[0]) / 2 + column * (max[0] - min[0]), z - (min[2] + max[2]) / 2 + row * (max[2] - min[2]), this.turns);
    return [this.at[0] + a, this.at[1] + y - min[1] + floor * this.floorHeight, this.at[2] + b];
  }

  /** The space of the blueprints only, without the lines. */
  get solid() {
    return between(this.toWorld(this.piece.min), this.toWorld(this.piece.max, [this.columns - 1, this.rows - 1, this.floors - 1]));
  }
  /** The space that the copies take, with the lines that join them. */
  get space() {
    const { min, max } = this.solid;
    if (this.lines < 2) return { min, max };
    const { room } = this.layout,
      sides = this.piece.ports.filter((p) => !this.apart.has(p.id)).map((p) => turn(...sideOf(this.piece, p, this.back).out, this.turns));
    for (const [i, k] of [0, 2].entries()) {
      if (sides.some((d) => d[i] < 0)) min[k] -= room;
      if (sides.some((d) => d[i] > 0)) max[k] += room;
    }
    return { min, max };
  }

  private get layout() {
    return (this.known ??= this.plan());
  }
  /** How far away the line of each opening is, how high, and how far to the side of the opening. Fluids are at the bottom. */
  private plan() {
    const { ports, min, max } = this.piece,
      sides = new Map<string, { port: P; out: Vec2 }[]>(),
      lines = new Map<string, { away: number; y: number; aside: number }>();
    let room = 0;
    for (const port of ports) {
      if (this.apart.has(port.id)) continue;
      const { out } = sideOf(this.piece, port, this.back),
        key = out.join();
      sides.set(key, [...(sides.get(key) ?? []), { port, out }]);
    }
    for (const all of sides.values()) {
      all.sort((a, b) => +b.port.pipe - +a.port.pipe || a.port.at[1] - b.port.at[1]);
      const k = all[0].out[0] ? 2 : 0,
        middle = (min[k] + max[k]) / 2,
        taken: number[] = [];
      let y = -Infinity;
      all.forEach(({ port }, i) => {
        y = Math.max(port.at[1], y + HIGHER);
        // The lifts of two openings that are one above the other stand side by side, away from the next row.
        const at = port.at[k],
          way = at < middle ? 1 : -1,
          rest = all
            .slice(i + 1)
            .map((o) => o.port.at[k])
            .filter((o) => Math.abs(o - at) > 0.1),
          aside = [0, 1, 2, 3, 4, 5].map((n) => n * BESIDE * way).find((d) => ![...taken, ...rest].some((o) => Math.abs(o - at - d) < BESIDE - 0.1)) ?? 0;
        taken.push(at + aside);
        lines.set(port.id, { away: FIRST + NEXT * (all.length - 1 - i), y, aside });
      });
      room = Math.max(room, FIRST + NEXT * (all.length - 1) + 2);
    }
    return { lines, room: Math.ceil(room / FOUNDATION) * FOUNDATION };
  }

  /** The opening of one of the rows. A row takes its items at the end where the opening is. */
  private gateOf(port: P, line = 0, aside = 0): Gate {
    const { x, far, out } = sideOf(this.piece, port, this.back),
      [, y, z] = port.at;
    return { at: this.toWorld([x + (out[0] ? 0 : aside), y, z + (out[0] ? aside : 0)], this.spot(far ? this.end(line) : line * this.columns)), out: turn(...out, this.turns) };
  }
  /** Where a belt or a pipe from outside joins the stack: once for each opening, at the edge of its space. */
  gate(port: P): Gate {
    if (this.lines < 2 || this.apart.has(port.id)) return this.gateOf(port);
    const { min, max } = this.space,
      { y, aside } = this.layout.lines.get(port.id)!,
      { at, out } = this.gateOf(port, 0, aside),
      edge = (i: 0 | 1, k: 0 | 2) => (out[i] ? (out[i] > 0 ? max[k] : min[k]) : at[k]);
    return { at: [edge(0, 0), this.at[1] + y - this.piece.min[1], edge(1, 2)], out };
  }
  /** All places where something from outside joins the stack: one, or one for each row if the rows have belts of their own. */
  gates(port: P): Gate[] {
    return this.apart.has(port.id) ? Array.from({ length: this.lines }, (_, i) => this.gateOf(port, i)) : [this.gate(port)];
  }

  /** The lines from the openings of the stack to its rows and floors: along the rows, and up at the first row. */
  get feeds(): Feed<P>[] {
    const { lines, rows, columns, copies, solid } = this;
    if (lines < 2) return [];
    return this.piece.ports
      .filter((p) => !this.apart.has(p.id))
      .map((port) => {
        const { away, y, aside } = this.layout.lines.get(port.id)!,
          up = y - port.at[1],
          parts: Feed["parts"] = [],
          joints: Vec3[] = [],
          /** The copies in a line, and in all that get their items through it. */
          count = (line: number) => this.end(line) - line * columns + 1,
          behind = (line: number) => {
            const floor = Math.floor(line / rows);
            let sum = 0;
            for (let i = line; i < lines; i++) if (Math.floor(i / rows) === floor || line % rows === 0) sum += count(i);
            return sum / copies;
          },
          // The point of the line in front of each row.
          points = Array.from({ length: lines }, (_, i): Vec3 => {
            const { at, out } = this.gateOf(port, i, aside),
              front = (d: number, k: 0 | 2) => (d ? (d > 0 ? solid.max[k] : solid.min[k]) + d * away : at[k]);
            return [front(out[0], 0), at[1] + up, front(out[1], 2)];
          }),
          add = (path: Vec3[], share: number) => parts.push({ path: port.out ? path.reverse() : path, share });
        add([this.gate(port).at, points[0]], 1);
        points.forEach((q, i) => {
          const { at, out } = this.gateOf(port, i),
            front: Vec3 = out[0] ? [q[0], at[1], at[2]] : [at[0], at[1], q[2]];
          // Down at the line, to the side, and then straight in.
          add([q, ...(up ? [[q[0], at[1], q[2]] as Vec3] : []), ...(aside ? [front] : []), at], count(i) / copies);
          if (i) add([points[i % rows ? i - 1 : i - rows], q], behind(i));
          // Something goes on from here, to the next row or up.
          if ((i % rows < rows - 1 && i + 1 < lines) || (i % rows === 0 && i + rows < lines)) joints.push(q);
        });
        return { port, parts, joints };
      });
  }
}
