import * as THREE from "three";
import { MATERIALS, beltMaterial } from "./materials.js";
import { branches, type Branches } from "./line.js";
import { merge } from "./merge.js";
import { pipelineJunction, wireShape } from "./parts.js";
import { distance } from "./vectors.js";
import { junctionsOf, straightPipe } from "./pipes.js";
import { beltJoint, portsAt, type BeltPort, type PortLine } from "./splitter.js";
import { box, chain, ribbon, type Group, type Vec2, type Vec3 } from "./shapes.js";

const ITEM_HEIGHT = 0.7;
/** The shape of the items on a belt. All models share it, thus nothing may dispose it. */
export const itemShape = new THREE.BoxGeometry(0.9, ITEM_HEIGHT, 0.9);
const PLACE = new THREE.Matrix4();
/** A belt with items: how far each point is from its start, its length, and the number of items. */
interface Track {
  path: Vec3[];
  far: number[];
  length: number;
  n: number;
}
function trackOf(path: Vec3[]): Track {
  const far = [0];
  for (let i = 1; i < path.length; i++) far.push(far[i - 1] + distance(path[i], path[i - 1]));
  const length = far.at(-1)!;
  // A long belt has fewer items, because each one costs time to draw.
  return { path, far, length, n: Math.max(1, Math.min(60, Math.round(length / 3))) };
}

/** How to draw a belt. */
export interface BeltStyle {
  /** The mark of the belt, 1 to 6. It sets the color. */
  mark?: number;
  /** If items move on it. */
  moving?: boolean;
}

/** How to draw a pipe. */
export interface PipeStyle {
  /** The mark of the pipe, 1 or 2. It sets the color. A function says it for each pipe of a list. */
  mark?: number | ((pipe: number) => number);
  /** Small arrows on its top show the way of the fluid, from the first point to the last, because a pipe has no items on it. A function says it for each pipe of a list. */
  arrows?: boolean | ((pipe: number) => boolean);
}

/** A lift from one height to another, which does not change. */
export interface PlainLift extends BeltStyle {
  at: Vec2;
  bottom: number;
  top: number;
  /** The items go down. */
  down?: boolean;
}

/** The way of the items in a lift, as `flow` takes it. An item stays between the two ends. */
export function liftPath({ at: [x, z], bottom, top, down }: PlainLift): Vec3[] {
  const path: Vec3[] = [
    [x, bottom, z],
    [x, top - ITEM_HEIGHT, z],
  ];
  return down ? path.reverse() : path;
}

/** A lift that ends on the upper floor. Its top moves with that floor. */
export interface FloorLift extends BeltStyle {
  at: Vec2;
  /** The height of its lower end, in the lower part of the model. The usual one is on the lower floor. */
  bottom?: number;
  /** The height of the upper floor, before it moves up. */
  to?: number;
  /** The items go down. */
  down: boolean;
}

/** The plate with the name of a factory. */
export interface NameStamp {
  name: string;
  /** The middle of its top, in its group. */
  at: Vec3;
  /** Its size on the ground. */
  size: number;
}

/** A plate with a text. The plate is an HTML element on top of the picture, and the viewer places it where it does not cover other plates. */
export interface Label {
  e: HTMLElement;
  text: string;
  /** The place that it points to. */
  p: Vec3;
  /** The floor of that place: 1 moves up with the upper floor. */
  floor: number;
  /** A plate beside the end of a lane. out is true if the lane goes out. */
  lane: boolean;
  out: boolean;
  /**
   * The plate of a whole factory or of a building: its size on the ground, and how many the model has with this name. The plates with a lower rank
   * get their places before all the others. Without a rank, it is 0.
   */
  stamp?: { size: number; n: number; rank?: number };
  /** A plate for a height. The viewer shows these in place of the others when a person asks for them. */
  tall: boolean;
  // The state of the viewer.
  v: THREE.Vector3;
  w: number;
  h: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  X?: number;
  Y: number;
  off: number;
  on: boolean;
  was?: boolean;
  lead: boolean;
  /** Which of the spots around its place a stamp has, or -1 if none was free. */
  spot?: number;
}

/** How to draw a label. */
export interface LabelStyle {
  sub?: string;
  floor?: number;
  lane?: boolean;
  out?: boolean;
  color?: string;
  stamp?: Label["stamp"];
  tall?: boolean;
  /** A dark plate, also for a stamp. */
  dark?: boolean;
}

/**
 * A 3D model, which holds the parts, the plates and everything that moves. The viewer passes an empty model to the `draw` method of what it shows.
 * A model can have two floors. In that case, the lower and the upper parts go in separate groups (`lowerFloors` and `upperFloors`), and the viewer
 * can move the floors apart.
 */
export class Model {
  readonly root = new THREE.Group();
  readonly labels: Label[] = [];
  /** The parts for a legend: [name, the group that it is in]. */
  readonly parts: [name: string, group: THREE.Object3D][] = [];
  /** The boxes of thin lines around the factories. */
  readonly frames: THREE.Object3D[] = [];
  readonly lowerFloors: THREE.Object3D[] = [];
  readonly upperFloors: THREE.Object3D[] = [];
  readonly lifts: { group: THREE.Group; sides: THREE.Mesh[]; items: THREE.Mesh[]; down: boolean; bottom: number; to: number }[] = [];
  /** The items that move on belts. Each entry is one part, also if it is for many belts. */
  readonly items: { o: THREE.InstancedMesh; paths: Vec3[][]; belts: Track[] }[] = [];
  /** The power lines from the lower floor to the upper one. y has the heights of the corners before the floors move. */
  private readonly wires: { shape: THREE.TubeGeometry; y: Float32Array; gap: number }[] = [];
  readonly riders: { o: THREE.Mesh; path: THREE.CurvePath<THREE.Vector3>; length: number; start: number; once: boolean }[] = [];
  private readonly stamps: (NameStamp & { group: Group })[] = [];

  constructor(private readonly plates: HTMLElement) {}

  /** Note a part for the legend. */
  note(name: string | false | undefined, group: Group) {
    if (name) this.parts.push([name, group]);
  }

  private noteBelt(group: Group, { mark = 1 }: BeltStyle) {
    this.note("mk" + mark, group);
  }

  /** A belt along a path. The points are on its top. */
  belt(group: Group, path: Vec3[], style: BeltStyle = {}) {
    this.noteBelt(group, style);
    ribbon(group, { points: path, material: beltMaterial(style.mark ?? 1) });
    if (style.moving) this.flow(group, [path]);
  }

  /** A pipe with straight parts, and a junction at each corner. The points are in its middle. */
  pipe(group: Group, points: Vec3[], style: PipeStyle = {}) {
    this.pipes(group, [points], style);
  }

  /** Pipes that belong together. There is a junction at each corner, and at each place where one pipe meets a different one. */
  pipes(group: Group, paths: Vec3[][], { mark = 1, arrows = false }: PipeStyle = {}) {
    if (!paths.length) return;
    const g = new THREE.Group();
    const marks = paths.map((_, n) => (typeof mark === "function" ? mark(n) : mark));
    for (const m of new Set(marks)) this.note("pipe" + m, group);
    paths.forEach((points, n) => {
      const style = { mark: marks[n], arrows: typeof arrows === "function" ? arrows(n) : arrows };
      for (let i = 1; i < points.length; i++) straightPipe(g, points[i - 1], points[i], style);
    });
    for (const at of junctionsOf(paths)) pipelineJunction(g, { at });
    merge(g);
    group.add(g);
  }

  /** Lines that split or come together, with a splitter, a merger or a junction where they meet. */
  branches(group: Group, lines: Branches) {
    branches(this, group, lines);
  }

  /**
   * The body of a splitter or a merger in a plan, with any ports, such as those of `Model.portsAt`. It does not check them. The classes of
   * satisfactory-engine/factory, such as SmartSplitter, make only what the game has. at is the middle of its bottom.
   */
  beltJoint(group: Group, joint: { at?: Vec3; ports?: BeltPort[] } = {}) {
    beltJoint(group, joint);
  }

  /**
   * The ports of a splitter or a merger where lines meet, for `beltJoint`. A line that starts there with rules, or that ends there with a priority, gives them
   * to its port. The sides without a line have their port too. merges says which of the two it is, because the lines alone do not: with one line in and one
   * out, it can be both.
   */
  static portsAt(at: Vec3, lines: PortLine[], options: { merges: boolean }): BeltPort[] {
    return portsAt(at, lines, options);
  }

  /** The items of many belts or lifts as one part, which is much faster to draw than one part for each item. most is the limit for all belts together. */
  flow(group: Group, paths: Vec3[][], most = 2000) {
    const belts = paths.filter((p) => p.length > 1).map(trackOf),
      all = belts.reduce((sum, b) => sum + b.n, 0),
      few = Math.min(1, most / all);
    for (const b of belts) b.n = Math.max(1, Math.floor(b.n * few));
    if (!belts.length) return;
    const o = new THREE.InstancedMesh(
      itemShape,
      MATERIALS.item,
      belts.reduce((sum, b) => sum + b.n, 0),
    );
    // The items move, thus the space that they took at first says nothing.
    o.frustumCulled = false;
    group.add(o);
    const items = { o, paths, belts };
    this.items.push(items);
    // The size of the model needs the places of the items before the first picture.
    this.moveItems(items, 0);
  }

  private moveItems({ o, belts }: Model["items"][number], time: number) {
    let k = 0;
    for (const { path, far, length, n } of belts)
      for (let j = 0; j < n; j++) {
        const s = ((j / n + (time * 3) / length) % 1) * length;
        let i = 1;
        while (i < far.length - 1 && far[i] < s) i++;
        const u = (s - far[i - 1]) / (far[i] - far[i - 1] || 1),
          [a, b] = [path[i - 1], path[i]];
        o.setMatrixAt(k++, PLACE.makeTranslation(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + ITEM_HEIGHT / 2, a[2] + (b[2] - a[2]) * u));
      }
    o.instanceMatrix.needsUpdate = true;
  }

  /** A lift to the upper floor. It gets longer when the floors move apart. */
  floorLift(group: Group, { at: [x, z], down, bottom = 1, to = 12, ...style }: FloorLift) {
    const lift = new THREE.Group();
    lift.position.set(x, 0, z);
    group.add(lift);
    this.noteBelt(lift, style);
    const sides = [-0.85, 0.85].map((a) => {
        const o = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1, 1.8), beltMaterial(style.mark ?? 1));
        o.position.x = a;
        lift.add(o);
        return o;
      }),
      items = (style.moving ? [0, 1, 2, 3] : []).map(() => {
        const o = new THREE.Mesh(itemShape, MATERIALS.item);
        lift.add(o);
        return o;
      });
    this.lifts.push({ group: lift, sides, items, down, bottom, to });
  }

  /** A power line from the lower floor to the upper one. It gets longer when the floors move apart. */
  floorWire(group: Group, wire: { from: Vec3; to: Vec3 }) {
    const shape = wireShape(wire);
    if (!shape) return;
    const o = new THREE.Mesh(shape, MATERIALS.path),
      { array, count } = shape.attributes.position;
    // Its end moves after this, thus the space that it took at first says nothing.
    o.frustumCulled = false;
    group.add(o);
    this.wires.push({ shape, y: Float32Array.from({ length: count }, (_, i) => array[3 * i + 1]), gap: 0 });
  }

  /** A lift that does not change. */
  lift(group: Group, lift: PlainLift) {
    const {
      at: [x, z],
      bottom,
      top,
    } = lift;
    this.noteBelt(group, lift);
    const m = beltMaterial(lift.mark ?? 1);
    [-0.85, 0.85].forEach((k) => box(group, { size: [0.25, top - bottom, 1.8], at: [x + k, (top + bottom) / 2, z], material: m }));
    if (lift.moving) this.flow(group, [liftPath(lift)]);
  }

  /** A person that rides through a tube. once is true if the person does not come back. */
  rider(group: Group, points: Vec3[], once = false) {
    const path = chain(points),
      o = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), MATERIALS.primary);
    o.scale.z = 1.8;
    group.add(o);
    this.riders.push({ o, path, length: path.getLength(), start: this.riders.length * 9, once });
  }

  /** A box of thin lines around a factory. */
  addFrame(f: THREE.Object3D) {
    this.frames.push(f);
    this.note("box", f);
  }

  /** A plate with a text that points to a place. `sub` is a second line in smaller letters. A page can change the look of the element that this returns. */
  label(text: string, p: Vec3, { sub, floor = 0, lane = false, out = false, color, stamp, tall = false, dark = false }: LabelStyle = {}): HTMLElement {
    const e = document.createElement("div");
    // White is a factory, orange is what goes in or out, and dark is all the rest.
    e.className = "lb" + (stamp && !dark ? "" : lane ? " lane" : " part") + (color ? " mc" : "");
    if (color) e.style.borderColor = color;
    e.textContent = text;
    for (const line of sub?.split("\n") ?? []) e.append(document.createElement("br"), line);
    this.plates.appendChild(e);
    this.labels.push({
      ...{ e, text, p, floor, lane, out, stamp, tall },
      ...{ v: new THREE.Vector3(), w: 0, h: 0, x: 0, y: 0, tx: 0, ty: 0, Y: 0, off: 0, on: false, lead: false },
    });
    return e;
  }

  /** Take all plates away, so that a page can put others in their place. */
  clearLabels() {
    this.labels.forEach((l) => l.e.remove());
    this.labels.length = 0;
  }

  /** Give a factory in the model a plate with its name. */
  nameStamp(group: Group, stamp: NameStamp) {
    this.stamps.push({ ...stamp, group });
  }

  /** The viewer calls this when the model is complete, because the plates need the final places of the groups. */
  finish() {
    this.root.updateMatrixWorld(true);
    const n: Record<string, number> = {};
    this.stamps.forEach((s) => (n[s.name] = (n[s.name] || 0) + 1));
    this.stamps.forEach(({ name, group, at, size }) => this.label(name, group.localToWorld(new THREE.Vector3(...at)).toArray() as Vec3, { stamp: { size, n: n[name] } }));
  }

  /** Free the memory of the graphics card. The viewer calls this when it shows something else. */
  dispose() {
    const copies: THREE.InstancedMesh[] = [];
    this.root.traverse((o) => {
      const { geometry, isInstancedMesh } = o as THREE.InstancedMesh;
      if (geometry && geometry !== itemShape) geometry.dispose();
      if (isInstancedMesh) copies.push(o as THREE.InstancedMesh);
    });
    // For each of these, three.js looks through all geometries that it still has. Thus they come last.
    for (const o of copies) o.dispose();
    this.clearLabels();
  }

  /** Move the items, the lifts and the riders to their places. time is in seconds, and gap is the space between the floors. */
  pose(time: number, gap: number) {
    this.upperFloors.forEach((group) => (group.position.y = gap));
    this.lifts.forEach((l) => {
      const [lo, hi] = [l.bottom + 0.6, l.to + 0.6 + gap];
      l.sides.forEach((o) => {
        o.scale.y = hi - lo + 1;
        o.position.y = (hi + lo) / 2;
      });
      l.items.forEach((o, i) => {
        const u = (i / 4 + (time * 3) / (hi - lo)) % 1;
        o.position.y = lo + (l.down ? 1 - u : u) * (hi - lo) + 0.3;
      });
    });
    for (const w of this.wires) {
      if (w.gap === gap) continue;
      w.gap = gap;
      // Each part of the line moves up as much as it is nearer to the upper end.
      const { position, uv } = w.shape.attributes;
      w.y.forEach((y, i) => position.setY(i, y + gap * uv.getX(i)));
      position.needsUpdate = true;
    }
    this.riders.forEach((r) => {
      const h = ((time * 7 + r.start) / (r.length + 8)) % 2,
        w = ((h < 1 ? h : r.once ? h - 1 : 2 - h) * (r.length + 8)) / r.length - 4 / r.length,
        u = Math.min(0.999, Math.max(0.001, w));
      r.o.position.copy(r.path.getPointAt(u));
      r.o.lookAt(r.o.position.clone().add(r.path.getTangentAt(u)));
      r.o.visible = w > 0 && w < 1;
    });
    for (const items of this.items) this.moveItems(items, time);
  }
}
