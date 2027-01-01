// Where the copies of a factory stand: in a row, or in a stack of rows, columns and floors. From the outside a stack is like one large
// factory: each belt and each pipe has one opening, and the lines behind it go to all rows and floors.
import { MATERIALS, box, groupAt, type Model, type Vec2, type Vec3 } from "../model/index.js";
import { distance } from "../model/vectors.js";
import type { Lane } from "../production/lanes.js";
import type { FactoryPort } from "../production/piece.js";
import type { Through } from "../production/through.js";
import type { PipeRun } from "../production/ways.js";
import { Belt, Lift, Pipe } from "./building.js";
import { Factory } from "./factory.js";
import { wiringOf, wiringSteps } from "./wiring.js";

/** The information that a `Stack` needs about an opening of a factory. */
export type Opening = Pick<FactoryPort, "id" | "out" | "pipe" | "at">;
/** The information that a `Stack` needs about a factory. A `Factory` provides all of it. */
export interface Stackable<P extends Opening = FactoryPort> {
  ports: P[];
  /** The corners of the space that one copy takes. */
  space: { min: Vec3; max: Vec3 };
  /** The corners of its buildings alone, if they are smaller. */
  built?: { min: Vec3; max: Vec3 };
  /** The thickness of the floor below each copy, if it is not in the factory. Then the copies stand that much higher. */
  floorBelow?: number;
}
/** The place of a copy in a stack. Columns follow the x axis of the factory, and rows follow the z axis. */
export type Spot = [column: number, row: number, floor: number];

/** What `new Stack` takes. */
export interface StackOptions {
  copies: number;
  /** The most rows and floors. A stack has fewer if there are not enough copies. The columns follow from the copies. */
  rows?: number;
  floors?: number;
  /** The middle of the first copy on the ground, and its height. */
  at?: Vec3;
  /** Quarter turns. */
  turns?: number;
  /** The row uses its openings at the other end: all of them, or only those with these ids. The factory must have a lane that can go both ways there. */
  back?: boolean | readonly string[];
  /** From one floor to the next. The usual one is the height of the factory and of the floor below it, on the height grid of the game. */
  floorHeight?: number;
  /** How many copies one belt or one pipe can serve, by the id of the opening. With more copies, the stack has more lines, each for some of the rows and floors. */
  most?: Record<string, number>;
  /** The ways of its pipes through the factory (`through` of a `Layout`), by the id of the opening. With these, the copies join inside, and not in front of the stack. */
  through?: ReadonlyMap<string, Through>;
}
/** An opening of a stack, in world coordinates. `out` is the direction away from the factory. */
export interface Gate {
  at: Vec3;
  out: Vec2;
  /** How many copies get their items through it. */
  copies: number;
}
/**
 * A place where the pipe of a copy connects to other copies or to the outside. `copies` is the number of copies that get their items from this copy through
 * that place. It is below 0 where the items of this copy come in.
 */
export interface Tap {
  /** A place in the factory. Without one, it is the opening. */
  at?: Vec3;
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
/** Where the line in front of the stack is for one opening, seen from that opening. */
interface Line {
  /** How much higher it is, and how far to the side. */
  raise: number;
  aside: number;
  /** How far to the side of the line its lifts to the next floor stand. 0 is behind it. They take turns. */
  lifts: [number, number];
}
/** The lines that serve one opening in a stack, in the direction of the items. If one line cannot carry everything, an opening has more than one feed. */
export interface Feed<P extends Opening = FactoryPort> {
  port: P;
  /** share is how much of all goes through this part. */
  parts: { path: Vec3[]; share: number }[];
  /** Where a splitter, a merger or a junction is. */
  joints: Vec3[];
  /** The middle of each hole that a pipe needs in a floor, and how thick the floor is. */
  holes: { at: Vec3; thickness: number }[];
  /** How the line in front of the stack is built: how far it is above the opening and to its side, how many rows it serves, and how many times it goes up. A feed inside the factories has none. */
  line?: { raise: number; aside: number; rows: number; up: number; beside?: number };
  /** What the line in front of the stack needs, such as "3 splitters, 4 m above the openings, with a 4 m lift down to each row". It is empty if there is none. */
  wiring: string;
}
/** A belt or a pipe from one copy in a row to the copy beside it, in the direction of the items. */
export interface Join<P extends Opening = FactoryPort> {
  port: P;
  path: [from: Vec3, to: Vec3];
  /** The number of the first of the two copies. The other one is the next. */
  copy: number;
  /** How many copies get their items through it, or send them. */
  copies: number;
}
/** A row of a block, and how the items come to it. */
interface Step {
  line: number;
  /** The line that the items come from, or go to. The first one has none. */
  from?: number;
  up: boolean;
  /** The way is inside the factories. */
  inside: boolean;
}

/** The lines of a stack are this far from the factories, one above the other. */
const AWAY = 4,
  HIGHER = 4,
  /** From the middle of a splitter to the middle of a lift: half of each one. The lifts to the rows are before the line, and those to the next floor behind it. */
  LIFT = 3,
  /** The least height of a lift in the game. */
  LEAST = 4,
  BESIDE = 2.5,
  ROOM = 8,
  /** The height grid of the game. */
  STEP = 4,
  /** Places that are closer than this are the same. */
  SAME = 0.05;

const turn = (x: number, z: number, turns: number): Vec2 =>
  [
    [x, z],
    [z, -x],
    [-x, -z],
    [-z, x],
  ][((turns % 4) + 4) % 4] as Vec2;
const between = (a: Vec3, b: Vec3) => ({ min: a.map((v, i) => Math.min(v, b[i])) as Vec3, max: a.map((v, i) => Math.max(v, b[i])) as Vec3 });

/** The side of the factory where an opening is. */
function sideOf({ min, max }: Stackable["space"], { at }: Opening, back = false) {
  const x = back ? min[0] + max[0] - at[0] : at[0],
    z = at[2],
    // The nearest side of the factory. The sides at the ends of the row come first.
    sides: [number, Vec2][] = [
      [x - min[0], [-1, 0]],
      [max[0] - x, [1, 0]],
      [z - min[2] + 0.5, [0, -1]],
      [max[2] - z + 0.5, [0, 1]],
    ],
    [, out] = sides.reduce((a, b) => (b[0] < a[0] ? b : a));
  return { x, far: x > (min[0] + max[0]) / 2, out };
}
/** Arranges copies of one factory in rows, columns and floors, and finds the lines that connect them. */
export class Stack<P extends Opening = FactoryPort> {
  readonly rows: number;
  readonly columns: number;
  readonly floors: number;
  /** The rows of all floors together. The last one can be shorter. */
  readonly lines: number;
  readonly floorHeight: number;
  private readonly copies: number;
  private readonly at: Vec3;
  private readonly turns: number;
  private readonly back: boolean | readonly string[];
  private readonly most: Record<string, number>;
  /** The openings that need no lines in front of the stack, and no other one on that side does. */
  private readonly bare: Set<string>;
  private known?: ReturnType<Stack<P>["plan"]>;

  /** The corners and the floor of one copy. */
  private readonly one: Stackable["space"];
  private readonly slab: number;
  private readonly through?: ReadonlyMap<string, Through>;

  constructor(
    /** What it has copies of. An app that draws a factory in its own way can give only its places. */
    readonly factory: Stackable<P>,
    { copies, rows = 1, floors = 1, at = [0, 0, 0], turns = 0, back = false, floorHeight, most = {}, through }: StackOptions,
  ) {
    const { ports, space, floorBelow = 0 } = factory;
    this.one = space;
    this.slab = floorBelow;
    this.through = through;
    const n = Math.max(1, copies),
      upTo = (v: number, most: number) => Math.max(1, Math.min(most, Math.round(v))),
      r = Stack.canHaveRows(factory) ? upTo(rows, n) : 1,
      f = upTo(floors, Math.ceil(n / r));
    this.copies = n;
    this.columns = Math.ceil(n / (r * f));
    this.lines = Math.ceil(n / this.columns);
    this.rows = Math.min(r, this.lines);
    this.floors = Math.ceil(this.lines / r);
    this.floorHeight = floorHeight ?? Math.ceil((space.max[1] - space.min[1] + floorBelow) / STEP - 0.01) * STEP;
    this.at = at;
    this.turns = turns;
    this.back = back;
    this.most = most;
    const sideAt = (p: P) => sideOf(space, p, this.isBack(p)).out.join(),
      busy = new Set(ports.filter((p) => this.isOutside(p)).map(sideAt));
    this.bare = new Set(ports.filter((p) => !busy.has(sideAt(p))).map((p) => p.id));
  }

  /** If the copies of a factory can stand in more than one row. Not if an opening is at the side where the next row is. */
  static canHaveRows({ ports, space }: Stackable<Opening>): boolean {
    return ports.every((port) => !sideOf(space, port).out[1]);
  }

  private isBack({ id }: P) {
    return typeof this.back === "boolean" ? this.back : this.back.includes(id);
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
  /** How many copies of its row use the lane of an opening in this copy: itself, and those behind it. All go through the copy at the opening of the row. */
  carries(port: P, copy: number): number {
    const line = Math.floor(copy / this.columns),
      column = copy % this.columns;
    return sideOf(this.one, port, this.isBack(port)).far ? column + 1 : this.count(line) - column;
  }
  /**
   * The belts and the pipes between the copies of each row, from the lanes of the factory (`lanes` of a `Layout`, or `lanesAt` with the openings of an app). A lane that
   * does not go straight through the factory has none.
   */
  joins(lanes: (Pick<Lane, "at" | "next"> & { port: P })[]): Join<P>[] {
    const wide = this.one.max[0] - this.one.min[0];
    return lanes.flatMap(({ port, at, next }) => {
      if (!next || [1, 2].some((k) => Math.abs(at[k] - next[k]) > SAME)) return [];
      const [left, right] = at[0] < next[0] ? [at, next] : [next, at];
      if (left[0] + wide - right[0] < SAME) return [];
      const { far } = sideOf(this.one, port, this.isBack(port));
      return Array.from({ length: this.copies }, (_, i) => i).flatMap((copy): Join<P>[] => {
        if (copy === this.end(Math.floor(copy / this.columns))) return [];
        const path: Join["path"] = [this.toWorld(right, this.spot(copy)), this.toWorld(left, this.spot(copy + 1))];
        // An input goes away from the opening of the row, and an output goes to it.
        if (far !== port.out) path.reverse();
        return [{ port, path, copy, copies: this.carries(port, far ? copy : copy + 1) }];
      });
    });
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

  /** The way of a pipe through the factories. A row that is not full ends too early for it, if the opening is at that end. */
  private throughOf(port: P): Through {
    const uneven = this.copies % this.columns > 0 && sideOf(this.one, port, this.isBack(port)).far;
    return (!uneven && this.through?.get(port.id)) || {};
  }
  /** How the items come to each line of a block, the first line first. */
  private steps(port: P, block: Block): Step[] {
    const { row, floor } = this.throughOf(port),
      own = this.linesOf(block),
      { min, max } = this.one,
      level = (line: number) => Math.floor(line / this.rows),
      // Inside, the items go through a row to reach the next one. Thus they start at the side of the opening.
      last = row && port.at[2] > (min[2] + max[2]) / 2,
      along = (at: number) => own.filter((line) => level(line) === at).sort((a, b) => (last ? b - a : a - b));
    // In front of the stack, the line goes along the rows, up at the last one, and back along the rows of the next floor. Thus no two lifts are in one place.
    if (!row && !floor) {
      const order = Array.from({ length: block.floors }, (_, i) => (i % 2 ? along(block.floor + i).reverse() : along(block.floor + i))).flat();
      return order.map((line, i) => ({ line, from: order[i - 1], up: i > 0 && level(line) !== level(order[i - 1]), inside: false }));
    }
    return Array.from({ length: block.floors }, (_, i) => along(block.floor + i)).flatMap((lines, i) =>
      lines.map((line, k): Step => {
        if (!i && !k) return { line, up: false, inside: false };
        // Without a way to the next row, each row can still have its own way up.
        const up = i > 0 && (!k || (!!floor && !row)),
          from = up ? line - this.rows : lines[k - 1];
        return { line, from, up, inside: !!(up ? floor : row) };
      }),
    );
  }
  /** If an opening needs a line in front of the stack. */
  private isOutside(port: P) {
    return this.blocks(port).some((block) => this.steps(port, block).some((s) => s.from !== undefined && !s.inside));
  }

  /** The place of a point of a copy in the world. */
  toWorld([x, y, z]: Vec3, [column, row, floor]: Spot = [0, 0, 0]): Vec3 {
    const { min, max } = this.one,
      [a, b] = turn(x - (min[0] + max[0]) / 2 + column * (max[0] - min[0]), z - (min[2] + max[2]) / 2 + row * (max[2] - min[2]), this.turns);
    return [this.at[0] + a, this.at[1] + this.slab + y - min[1] + floor * this.floorHeight, this.at[2] + b];
  }

  /** The space of the factories and their floors, without the lines. */
  get solid() {
    const { min, max } = this.one,
      [x, y, z] = min;
    return between(this.toWorld([x, y - this.slab, z]), this.toWorld(max, [this.columns - 1, this.rows - 1, this.floors - 1]));
  }
  /** The space that nothing else can stand in: the buildings alone, or all of the space if lines go around the copies. */
  get built() {
    if (this.lines > 1 || !this.factory.built) return this.space;
    const { min, max } = this.factory.built;
    return between(this.toWorld([min[0], min[1] - this.slab, min[2]]), this.toWorld(max, [this.columns - 1, this.rows - 1, this.floors - 1]));
  }
  /** The space that the copies take, with the lines that join them. */
  get space() {
    const { min, max } = this.solid;
    if (this.lines < 2) return { min, max };
    const { room } = this.layout,
      sides = this.factory.ports.filter((p) => !this.bare.has(p.id)).map((p) => turn(...sideOf(this.one, p, this.isBack(p)).out, this.turns));
    for (const [i, k] of [0, 2].entries()) {
      if (sides.some((d) => d[i] < 0)) min[k] -= room;
      if (sides.some((d) => d[i] > 0)) max[k] += room;
    }
    return { min, max };
  }

  private get layout() {
    return (this.known ??= this.plan());
  }
  private lineOf(port: P): Line {
    return this.layout.lines.get(port.id) ?? { raise: 0, aside: 0, lifts: [0, 0] };
  }
  /** Where the line of each opening is. Fluids are at the bottom. */
  private plan() {
    const { min, max } = this.one,
      { ports } = this.factory,
      sides = new Map<string, { port: P; out: Vec2 }[]>(),
      lines = new Map<string, Line>();
    for (const port of ports) {
      if (this.bare.has(port.id)) continue;
      const { out } = sideOf(this.one, port, this.isBack(port)),
        key = out.join();
      sides.set(key, [...(sides.get(key) ?? []), { port, out }]);
    }
    for (const every of sides.values()) {
      // An opening without a line in front goes straight out, and the lines of the others pass above or below it.
      const [all, straight] = [true, false].map((is) => every.filter(({ port }) => this.isOutside(port) === is));
      all.sort((a, b) => +b.port.pipe - +a.port.pipe || a.port.at[1] - b.port.at[1]);
      const k = all[0].out[0] ? 2 : 0,
        middle = (min[k] + max[k]) / 2,
        taken = straight.map(({ port }) => port.at[k]),
        heights = straight.map(({ port }) => port.at[1]).sort((a, b) => a - b);
      let y = -Infinity;
      for (const { port } of all) {
        const low = port.at[1];
        // A lift has whole meters.
        const from = (v: number) => (v > low + 0.01 ? low + Math.max(LEAST, Math.ceil(v - low - 0.01)) : low);
        y = from(y + HIGHER);
        for (const h of heights) if (Math.abs(h - y) < HIGHER - 1) y = from(h + HIGHER);
        lines.set(port.id, { raise: y - low, aside: 0, lifts: [0, 0] });
      }
      const inward = (at: number) => (at < middle ? 1 : -1),
        /** The first free place for a lift to the side of a line, in the factory. */
        beside = (at: number, ways: number[], from = LIFT) =>
          Array.from({ length: 2 * (max[k] - min[k]) }, (_, n) => from + n / 2)
            .flatMap((d) => ways.map((way) => d * way))
            .find((d) => at + d > min[k] + 1 && at + d < max[k] - 1 && !taken.some((o) => Math.abs(o - at) > 0.1 && Math.abs(o - at - d) < BESIDE - 0.4));
      // Two openings that are one above the other: the upper line goes straight in. The lower one does too if its lifts have room beside it.
      // Otherwise all of it is to the side.
      for (const [i, { port }] of [...all.entries()].reverse()) {
        const at = port.at[k],
          way = inward(at),
          line = lines.get(port.id)!,
          below = all.slice(0, i).map((o) => o.port.at[k]).filter((o) => Math.abs(o - at) > 0.1), // prettier-ignore
          aside = [0, 1, 2, 3, 4, 5].map((n) => n * BESIDE * way).find((d) => ![...taken, ...below].some((o) => Math.abs(o - at - d) < BESIDE - 0.1)) ?? 0,
          /**
           * The openings for belts one above the other here. If one has a line that starts at a higher floor, that comes straight in, and no lift stands in
           * front of it. Pipes have no lifts, so they do not count.
           */
          near = port.pipe ? [] : all.filter(({ port: o }) => !o.pipe && Math.abs(o.at[k] - at) < BESIDE - 0.1),
          crossing = near.length > 1 && near.some(({ port: o }) => this.blocks(o).some((b) => b.floor > 0)),
          crossed = crossing && near.some(({ port: o }) => o !== port && this.blocks(o).some((b) => b.floor > 0)),
          first = (crossed || (aside && !line.raise)) && beside(at, [way]),
          // With one way up, one place is enough.
          next = first && crossing && !this.blocks(port).some((b) => b.floors > 2) ? first : first && beside(at, [way], Math.abs(first) + LIFT);
        if (first && next && (!aside || !line.raise)) line.lifts = [first, next];
        else line.aside = aside;
        taken.push(...[0, ...line.lifts].map((d) => at + line.aside + d));
      }
      // Each other line has a second place for a lift, because the lift from the floor below can be in the first one.
      for (const { port } of all) {
        const { aside, lifts } = lines.get(port.id)!,
          at = port.at[k] + aside,
          way = inward(at);
        if (lifts[0]) continue;
        lifts[1] = beside(at, [way, -way]) ?? LIFT * way;
        taken.push(at + lifts[1]);
      }
    }
    return { lines, room: sides.size ? ROOM : 0 };
  }

  /** The opening of one of the rows. A row takes its items at the end where the opening is. */
  private gateOf(port: P, line = 0, aside = 0): Omit<Gate, "copies"> {
    const { x, far, out } = sideOf(this.one, port, this.isBack(port)),
      [, y, z] = port.at;
    return { at: this.toWorld([x + (out[0] ? 0 : aside), y, z + (out[0] ? aside : 0)], this.spot(far ? this.end(line) : line * this.columns)), out: turn(...out, this.turns) };
  }
  /** Where the line of a block starts, at the edge of the space of the stack. */
  private gateAt(port: P, block: Block): Gate {
    const lines = this.linesOf(block),
      [{ line }] = this.steps(port, block),
      copies = lines.reduce((sum, i) => sum + this.count(i), 0);
    if (this.lines < 2 || this.bare.has(port.id)) return { ...this.gateOf(port, line), copies };
    const { min, max } = this.space,
      { raise, aside } = this.lineOf(port),
      { at, out } = this.gateOf(port, line, aside),
      edge = (i: 0 | 1, k: 0 | 2) => (out[i] ? (out[i] > 0 ? max[k] : min[k]) : at[k]);
    return { at: [edge(0, 0), at[1] + raise, edge(1, 2)], out, copies };
  }
  /** All places where something from outside joins the stack: one for each belt or pipe that the opening needs. */
  gates(port: P): Gate[] {
    return this.blocks(port).map((block) => this.gateAt(port, block));
  }
  /** The first of these places. It is the only one if one belt or pipe can carry everything. */
  gate(port: P): Gate {
    return this.gateAt(port, this.blocks(port)[0]);
  }

  /**
   * Where the pipe of a copy joins the other rows and floors inside the factories, for `pipeRuns` of a `Layout`. For an output, read it the other way: the
   * items go out where copies is below 0. What it does not name goes on to the next copies of the row. Only the copy at the opening of its
   * row has any.
   */
  taps(port: P, copy: number): Tap[] {
    const line = Math.floor(copy / this.columns),
      { far } = sideOf(this.one, port, this.isBack(port)),
      block = this.blocks(port).find((b) => this.linesOf(b).includes(line));
    if (this.lines < 2 || !block || copy !== (far ? this.end(line) : line * this.columns)) return [];
    const { row, floor } = this.throughOf(port),
      steps = this.steps(port, block),
      { from, up, inside } = steps.find((s) => s.line === line)!,
      behind = (i: number): number => steps.filter((s) => s.from === i && s.inside).reduce((sum, s) => sum + behind(s.line), this.count(i)),
      /** The end in this copy of a way to another line. */
      end = (other: number, isUp: boolean) => (isUp ? floor!.at : other > line ? row!.from : row!.to);
    return [
      { ...(from !== undefined && inside && { at: end(from, up) }), copies: -behind(line) },
      ...steps.filter((s) => s.from === line && s.inside).map((s) => ({ at: end(s.line, s.up), copies: behind(s.line) })),
    ];
  }

  /**
   * The lines from the openings of the stack to its rows and floors: along the rows, and up at the first row. A pipe goes through the
   * factories where it can.
   */
  get feeds(): Feed<P>[] {
    if (this.lines < 2) return [];
    return this.factory.ports.flatMap((port) => this.blocks(port).map((block) => this.feedOf(port, block))).filter((f) => f.parts.length);
  }
  private feedOf(port: P, block: Block): Feed<P> {
    const { copies, solid } = this,
      { row, floor } = this.throughOf(port),
      { raise, aside, lifts } = this.lineOf(port),
      parts: Feed["parts"] = [],
      joints: Vec3[] = [],
      holes: Feed["holes"] = [],
      steps = this.steps(port, block),
      after = (line: number, inside?: boolean) => steps.filter((s) => s.from === line && (inside === undefined || s.inside === inside)),
      /** How many copies are in a line and in those behind it. */
      behind = (line: number, inside?: boolean): number => after(line, inside).reduce((sum, s) => sum + behind(s.line), this.count(line)),
      /** The point of the feed in front of a row, or one that is farther away from the row (far) or to its side. */
      pointOf = (line: number, far = 0, side = 0): Vec3 => {
        const { at, out } = this.gateOf(port, line, aside + side),
          front = (d: number, k: 0 | 2) => (d ? (d > 0 ? solid.max[k] : solid.min[k]) + d * (AWAY + far) : at[k]);
        return [front(out[0], 0), at[1] + raise, front(out[1], 2)];
      },
      /** If the lift from the floor below comes to a row from its side, because the one to the next floor needs the place behind the line, or the other way round. */
      fromSide = ({ from, up }: Step): boolean => {
        const before = steps.find((s) => s.line === from);
        return !!before && up && (before.from === undefined || (before.up && !before.inside && !fromSide(before)));
      },
      /** How far to the side of a row the feed comes from, or goes to: a lift, or another row, which is farther away than all lifts. */
      sideAt = (step: Step, line: number) => (step.up ? lifts[fromSide(step) ? 1 : 0] : (step.from! + step.line - 2 * line) * Infinity),
      /** How far to the side of a row the feed parts. If it comes and goes on at the same side, it parts there, or it would go back over itself. */
      partAt = (line: number): number => {
        const own = steps.find((s) => s.line === line)!,
          [next, more] = after(line, false),
          come = own.from === undefined || own.inside ? 0 : sideAt(own, line),
          go = next && !more ? sideAt(next, line) : 0;
        return come * go > 0 ? Math.sign(go) * Math.min(Math.abs(come), Math.abs(go)) : 0;
      },
      /** The way of the feed to a row from the one before it. */
      wayTo = (step: Step): Vec3[] => {
        const [from, line] = [step.from!, step.line];
        const [start, end] = [pointOf(from, 0, partAt(from)), pointOf(line, 0, partAt(line))];
        if (!step.up) return [start, end];
        const side = lifts[fromSide(step) ? 1 : 0],
          lift = pointOf(from, LIFT, side),
          raised = (p: Vec3): Vec3 => [p[0], end[1], p[2]];
        return [start, pointOf(from, 0, side), lift, raised(lift), raised(pointOf(from, 0, side)), raised(pointOf(from, 0, partAt(line))), end];
      },
      /** A point of the copy with the opening of a line. */
      inside = (p: Vec3, line: number) => this.toWorld(p, this.spot(sideOf(this.one, port, this.isBack(port)).far ? this.end(line) : line * this.columns)),
      add = (points: Vec3[], amount: number) => {
        const path = points.filter((p, i) => !i || p.some((v, k) => Math.abs(v - points[i - 1][k]) > 0.01));
        parts.push({ path: port.out ? path.reverse() : path, share: amount / copies });
      };
    for (const step of steps) {
      const { line, from, up, inside: within } = step;
      const { at, out } = this.gateOf(port, line),
        goesOn = after(line, false).length > 0,
        // A block that is only one row still starts as high as the other lines of its opening, because those of other openings pass below.
        outside = goesOn || (from === undefined && this.layout.lines.has(port.id));
      /** The feed up to this row. */
      let way: Vec3[] = [];
      if (from === undefined) {
        const gate = this.gateAt(port, block).at;
        if (outside) way = [gate, pointOf(line)];
        else if (distance(gate, at) > 0.01) add([gate, at], behind(line));
      } else if (!within) way = wayTo(step);
      else if (up) {
        const [p, q] = [inside(floor!.at, from), inside(floor!.at, line)];
        add([p, q], behind(line));
        joints.push(p, q);
        holes.push({
          at: [q[0], this.at[1] + this.spot(line * this.columns)[2] * this.floorHeight + floor!.thickness / 2, q[2]],
          thickness: floor!.thickness,
        });
      } else {
        const [low, high] = [Math.min(from, line), Math.max(from, line)],
          ends = [inside(row!.from, low), inside(row!.to, high)];
        add(from < line ? ends : ends.reverse(), behind(line));
      }
      if (!outside && (from === undefined || within)) continue;
      const q = pointOf(line),
        drop = raise || aside ? pointOf(line, -LIFT) : q,
        front: Vec3 = out[0] ? [drop[0], at[1], at[2]] : [at[0], at[1], drop[2]],
        // Down before the line, to the side, and then straight in.
        last = [...(drop === q ? [] : [drop]), ...(raise ? [[drop[0], at[1], drop[2]] as Vec3] : []), ...(aside ? [front] : []), at];
      // Something goes on from here, to the next row or up. Without that, it is all one belt.
      if (goesOn || !way.length) {
        if (way.length) add(way, behind(line));
        const part = pointOf(line, 0, partAt(line));
        add([part, q, ...last], behind(line, true));
        if (goesOn) joints.push(part);
      } else add([...way, ...last], behind(line));
    }
    const outside = steps.filter((s) => !s.inside),
      line = outside.length > 1 && { raise, aside: Math.abs(aside), rows: outside.length, up: outside.filter((s) => s.up).length, ...(lifts[0] && { beside: Math.abs(lifts[0]) }) };
    return {
      ...{ port, parts, joints, holes: [...new Map(holes.map((h) => [h.at.join(), h])).values()] },
      ...(line && { line }),
      wiring: line ? wiringOf(port, line, this.floorHeight) : "",
    };
  }
  /** The steps to build all lines in front of the stack in the game. Without such lines, there are none. */
  get wiringSteps(): string[] {
    return wiringSteps(this.feeds, this);
  }

  /** The name of its factory. */
  get name(): string {
    return this.factory instanceof Factory ? this.factory.name : "";
  }

  /**
   * Draw all copies, with the lines that join them and the floors that a player builds below them. Each belt and each pipe has the mark that it needs for all
   * copies behind it. It needs a Factory, and not only its places.
   */
  draw(model: Model): void {
    if (!(this.factory instanceof Factory)) throw new Error("Only a stack of a Factory can draw itself.");
    const factory: Factory = this.factory,
      { layout, analysis } = factory,
      { lanes } = layout,
      { net, numbers } = analysis,
      { flows } = numbers,
      // Its lanes have the openings of the factory itself.
      portOf = ({ port }: Lane) => port as Opening as P,
      own = new Map(lanes.flatMap((lane) => [...lane.lines].map((id) => [id, lane] as const))),
      /** What one copy takes or gives at an opening in a minute. */
      rateAt = ({ id, items: [item], end, out }: FactoryPort) =>
        Math.abs(flows.get(end[0])?.perMinute ?? (net.get(item) ?? 0) / Math.max(1, factory.ports.filter((p) => p.id === id || (p.out === out && p.items[0] === item)).length)),
      rates = new Map(factory.ports.map((port) => [port.id, rateAt(port)])),
      style = ({ id, pipe }: Opening, copies: number, least = 1) => {
        const rate = rates.get(id)! * copies,
          line = pipe ? Pipe : Belt;
        return { mark: Math.max(least, line.markFor(rate) || line.speeds.length), moving: rate > 1e-6 };
      },
      drawFeed = ({ port, parts, joints, holes }: Pick<Feed<P>, "port" | "parts" | "joints" | "holes">, copies: number) =>
        model.branches(model.root, { parts, joints, holes, pipe: port.pipe, merges: port.out, arrows: true, style: (share) => style(port, copies * share) });

    for (let copy = 0; copy < this.copies; copy++) {
      const runs = new Map<string, PipeRun[]>();
      for (const lane of lanes) {
        const taps = lane.port.pipe ? this.taps(portOf(lane), copy) : [];
        if (taps.length) for (const [id, run] of layout.pipeRuns(lane, taps) ?? []) runs.set(id, run);
      }
      factory.drawCopy(model, {
        group: groupAt(model.root, { at: this.toWorld([0, 0, 0], this.spot(copy)), turns: this.turns }),
        style: (line) => {
          const lane = own.get(line.id),
            mark = line instanceof Belt || line instanceof Lift || line instanceof Pipe ? line.mark : 1;
          return lane ? style(lane.port, this.carries(portOf(lane), copy), mark) : { mark, moving: !!flows.get(line.id)?.perMinute };
        },
        runs: (pipe) => runs.get(pipe.id),
      });
    }
    for (const { port, path, copies } of this.joins(lanes.map((lane) => ({ ...lane, port: portOf(lane) }))))
      drawFeed({ port, parts: [{ path, share: 1 }], joints: [], holes: [] }, copies);
    for (const { port, ...feed } of this.feeds) drawFeed({ port, ...feed }, this.copies);

    if (!this.slab) return;
    const { min, max } = this.solid;
    for (let floor = 0; floor < this.floors; floor++)
      box(model.root, {
        size: [max[0] - min[0], this.slab, max[2] - min[2]],
        at: [(min[0] + max[0]) / 2, min[1] + floor * this.floorHeight + this.slab / 2, (min[2] + max[2]) / 2],
        material: MATERIALS.slab,
      });
  }
}
