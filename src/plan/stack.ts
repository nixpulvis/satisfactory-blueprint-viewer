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
  /** How many copies one belt or one pipe can serve, by the id of the opening. With more copies, the stack has more lines, each for some of the rows and floors. */
  most?: Record<string, number>;
}
/** An opening in the world. out is the direction away from the blueprint. */
export interface Gate {
  at: Vec3;
  out: Vec2;
  /** How many copies get their items through it. */
  copies: number;
}
/** Some of the rows and floors, which share one belt or one pipe. */
interface Block {
  /** The first row and floor, and how many. */
  row: number;
  floor: number;
  rows: number;
  floors: number;
}
/** The lines of one opening in a stack, in the direction in which the items go. An opening has more than one feed if one line cannot carry everything. */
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
  private readonly most: Record<string, number>;
  /** The openings that need no lines: all on that side have a belt or a pipe for each row. */
  private readonly bare: Set<string>;
  private known?: ReturnType<Stack<P>["plan"]>;

  constructor(
    readonly piece: Stackable<P>,
    { copies, rows = 1, floors = 1, at = [0, 0, 0], turns = 0, back = false, floorHeight, most = {} }: StackOptions,
  ) {
    const n = Math.max(1, copies),
      upTo = (v: number, most: number) => Math.max(1, Math.min(most, Math.round(v))),
      r = canHaveRows(piece) ? upTo(rows, n) : 1,
      f = upTo(floors, Math.ceil(n / r));
    this.copies = n;
    this.columns = Math.ceil(n / (r * f));
    this.lines = Math.ceil(n / this.columns);
    this.rows = Math.min(r, this.lines);
    this.floors = Math.ceil(this.lines / r);
    this.floorHeight = floorHeight ?? Math.ceil((piece.max[1] - piece.min[1]) / STEP - 0.01) * STEP;
    this.at = at;
    this.turns = turns;
    this.back = back;
    this.most = most;
    const sideAt = (p: P) => sideOf(piece, p, back).out.join(),
      busy = new Set(piece.ports.filter((p) => this.blocks(p).length < this.lines).map(sideAt));
    this.bare = new Set(piece.ports.filter((p) => !busy.has(sideAt(p))).map((p) => p.id));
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

  /** The copies in a line. */
  private count(line: number) {
    return this.end(line) - line * this.columns + 1;
  }
  /** The rows and floors that share one line, with as few lines as possible. A line goes along the rows first, and then up. */
  private blocks({ id }: P): Block[] {
    const { rows, floors } = this,
      // The most rows that one line can serve, on all floors together.
      most = Math.max(1, Math.floor((this.most[id] ?? Infinity) / this.columns + 1e-9));
    let best = { along: rows, up: floors };
    for (let r = Math.min(rows, most); r > 0; r--) {
      const along = Math.ceil(rows / r),
        up = Math.ceil(floors / Math.min(floors, Math.floor(most / r)));
      if (along * up < best.along * best.up) best = { along, up };
    }
    // The blocks are as equal as possible.
    const [r, f] = [Math.ceil(rows / best.along), Math.ceil(floors / best.up)],
      list: Block[] = [];
    for (let floor = 0; floor < floors; floor += f) for (let row = 0; row < rows; row += r) if (row + floor * rows < this.lines) list.push({ row, floor, rows: r, floors: f });
    return list;
  }
  /** The lines of a block, the first one first. */
  private linesOf({ row, floor, rows, floors }: Block) {
    return Array.from({ length: this.lines }, (_, i) => i).filter((i) => {
      const [r, f] = [(i % this.rows) - row, Math.floor(i / this.rows) - floor];
      return r >= 0 && r < rows && f >= 0 && f < floors;
    });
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
      sides = this.piece.ports.filter((p) => !this.bare.has(p.id)).map((p) => turn(...sideOf(this.piece, p, this.back).out, this.turns));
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
      if (this.bare.has(port.id)) continue;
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
  private gateOf(port: P, line = 0, aside = 0): Omit<Gate, "copies"> {
    const { x, far, out } = sideOf(this.piece, port, this.back),
      [, y, z] = port.at;
    return { at: this.toWorld([x + (out[0] ? 0 : aside), y, z + (out[0] ? aside : 0)], this.spot(far ? this.end(line) : line * this.columns)), out: turn(...out, this.turns) };
  }
  /** Where the line of a block starts, at the edge of the space of the stack. */
  private gateAt(port: P, block: Block): Gate {
    const lines = this.linesOf(block),
      copies = lines.reduce((sum, line) => sum + this.count(line), 0);
    if (this.lines < 2 || this.bare.has(port.id)) return { ...this.gateOf(port, lines[0]), copies };
    const { min, max } = this.space,
      { y, aside } = this.layout.lines.get(port.id)!,
      { at, out } = this.gateOf(port, lines[0], aside),
      edge = (i: 0 | 1, k: 0 | 2) => (out[i] ? (out[i] > 0 ? max[k] : min[k]) : at[k]);
    return { at: [edge(0, 0), at[1] + y - port.at[1], edge(1, 2)], out, copies };
  }
  /** All places where something from outside joins the stack: one for each belt or pipe that the opening needs. */
  gates(port: P): Gate[] {
    return this.blocks(port).map((block) => this.gateAt(port, block));
  }
  /** The first of these places. It is the only one if one belt or pipe can carry everything. */
  gate(port: P): Gate {
    return this.gateAt(port, this.blocks(port)[0]);
  }

  /** The lines from the openings of the stack to its rows and floors: along the rows, and up at the first row. */
  get feeds(): Feed<P>[] {
    if (this.lines < 2) return [];
    return this.piece.ports.filter((p) => !this.bare.has(p.id)).flatMap((port) => this.blocks(port).map((block) => this.feedOf(port, block)));
  }
  private feedOf(port: P, block: Block): Feed<P> {
    const { rows, copies, solid } = this,
      { away, y, aside } = this.layout.lines.get(port.id)!,
      up = y - port.at[1],
      parts: Feed["parts"] = [],
      joints: Vec3[] = [],
      own = this.linesOf(block),
      isFirst = (line: number) => line % rows === block.row,
      floorOf = (line: number) => Math.floor(line / rows),
      /** How much of all goes to a line and to those behind it. */
      behind = (line: number) => own.filter((i) => (floorOf(i) === floorOf(line) ? i >= line : isFirst(line) && i > line)).reduce((sum, i) => sum + this.count(i), 0) / copies,
      // The point of the feed in front of a row.
      pointOf = (line: number): Vec3 => {
        const { at, out } = this.gateOf(port, line, aside),
          front = (d: number, k: 0 | 2) => (d ? (d > 0 ? solid.max[k] : solid.min[k]) + d * away : at[k]);
        return [front(out[0], 0), at[1] + up, front(out[1], 2)];
      },
      add = (path: Vec3[], share: number) => parts.push({ path: port.out ? path.reverse() : path, share });
    add([this.gateAt(port, block).at, pointOf(own[0])], behind(own[0]));
    for (const line of own) {
      const { at, out } = this.gateOf(port, line),
        q = pointOf(line),
        front: Vec3 = out[0] ? [q[0], at[1], at[2]] : [at[0], at[1], q[2]];
      // Down at the line, to the side, and then straight in.
      add([q, ...(up ? [[q[0], at[1], q[2]] as Vec3] : []), ...(aside ? [front] : []), at], this.count(line) / copies);
      if (line !== own[0]) add([pointOf(isFirst(line) ? line - rows : line - 1), q], behind(line));
      // Something goes on from here, to the next row or up.
      if ((floorOf(line + 1) === floorOf(line) && own.includes(line + 1)) || (isFirst(line) && own.includes(line + rows))) joints.push(q);
    }
    return { port, parts, joints };
  }
}
