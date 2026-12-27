import * as THREE from "three";
import { MAT, beltMaterial } from "./materials.js";
import { box, chain, ribbon, type Vec3 } from "./shapes.js";

/** The shape of the items on a belt. All models share it, thus nothing may dispose it. */
export const itemShape = new THREE.BoxGeometry(0.9, 0.7, 0.9);

export interface BeltStyle {
  /** The mark of the belt, 1 to 6. It sets the color. */
  mark?: number;
  /** If items move on it. */
  moving?: boolean;
  /** Draw a pipe in place of a belt. */
  pipe?: boolean;
}

/** A plate with a text. It is a normal element on top of the picture, and the viewer puts it where it does not cover others. */
export interface Label {
  e: HTMLElement;
  text: string;
  /** The place that it points to. */
  p: Vec3;
  /** The deck of that place: 1 moves up with the upper deck. */
  deck: number;
  /** A plate beside the end of a lane. out is true if the lane goes out. */
  lane: boolean;
  out: boolean;
  /** The plate of a whole blueprint: its size on the ground, and how many the model has with this name. */
  stamp?: { size: number; n: number };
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
}

export interface LabelStyle {
  sub?: string;
  deck?: number;
  lane?: boolean;
  out?: boolean;
  color?: string;
  stamp?: Label["stamp"];
  tall?: boolean;
}

/**
 * One 3D model: its parts, its plates and what moves in it. A page gets an empty model from the viewer and draws in it.
 * A model can have two decks. Then the lower and the upper parts go in groups of their own (deck), and the viewer can move them apart.
 */
export class Model {
  readonly root = new THREE.Group();
  readonly labels: Label[] = [];
  /** The parts for a legend: [name, the group that it is in]. */
  readonly parts: [name: string, group: THREE.Object3D][] = [];
  /** The boxes of thin lines around the blueprints. */
  readonly frames: THREE.Object3D[] = [];
  readonly lows: THREE.Object3D[] = [];
  readonly ups: THREE.Object3D[] = [];
  readonly lifts: { group: THREE.Group; sides: THREE.Mesh[]; items: THREE.Mesh[]; down: boolean }[] = [];
  readonly items: { o: THREE.Mesh; path: Vec3[]; far: number[]; length: number; start: number }[] = [];
  readonly riders: { o: THREE.Mesh; path: THREE.CurvePath<THREE.Vector3>; length: number; start: number; once: boolean }[] = [];
  private stamps: { name: string; o: THREE.Object3D; at: Vec3; size: number }[] = [];

  constructor(private readonly plates: HTMLElement) {}

  /** Note a part for the legend. */
  note(name: string | false | undefined, g: THREE.Object3D) {
    if (name) this.parts.push([name, g]);
  }

  private noteBelt(g: THREE.Object3D, { pipe, mark = 1 }: BeltStyle) {
    this.note(pipe ? "pipe" : "mk" + mark, g);
  }

  /** A belt or a pipe along a path. The points are on its top. */
  belt(g: THREE.Object3D, path: Vec3[], style: BeltStyle = {}) {
    this.noteBelt(g, style);
    ribbon(g, path, style.pipe ? MAT.pipe : beltMaterial(style.mark ?? 1));
    if (style.pipe || !style.moving) return;
    const far = [0];
    for (let i = 1; i < path.length; i++) far.push(far[i - 1] + Math.hypot(...path[i].map((v, k) => v - path[i - 1][k])));
    const length = far.at(-1)!,
      // A long belt has fewer items, because each one costs time to draw.
      n = Math.max(1, Math.min(60, Math.round(length / 3)));
    for (let i = 0; i < n; i++) {
      const o = new THREE.Mesh(itemShape, MAT.item);
      g.add(o);
      this.items.push({ o, path, far, length, start: i / n });
    }
  }

  /** A lift between the two decks. It gets longer when the decks move apart. */
  deckLift(g: THREE.Object3D, x: number, z: number, down: boolean, style: BeltStyle = {}) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    g.add(group);
    this.noteBelt(group, style);
    const sides = [-0.85, 0.85].map((a) => {
        const o = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1, 1.8), style.pipe ? MAT.pipe : beltMaterial(style.mark ?? 1));
        o.position.x = a;
        group.add(o);
        return o;
      }),
      items = (style.pipe || !style.moving ? [] : [0, 1, 2, 3]).map(() => {
        const o = new THREE.Mesh(itemShape, MAT.item);
        group.add(o);
        return o;
      });
    this.lifts.push({ group, sides, items, down });
  }

  /** A lift from height lo to height hi, which does not change. */
  lift(g: THREE.Object3D, x: number, z: number, lo: number, hi: number, style: BeltStyle = {}) {
    this.noteBelt(g, style);
    const m = style.pipe ? MAT.pipe : beltMaterial(style.mark ?? 1);
    [-0.85, 0.85].forEach((k) => box(g, 0.25, hi - lo, 1.8, x + k, (hi + lo) / 2, z, m));
    if (style.pipe || !style.moving) return;
    for (let k = 0; k < 2; k++) {
      const o = new THREE.Mesh(itemShape, MAT.item);
      o.position.set(x, lo + 1.5 + k * 2.2, z);
      g.add(o);
    }
  }

  /** A person that rides through a tube. once is true if the person does not come back. */
  rider(g: THREE.Object3D, points: Vec3[], once = false) {
    const path = chain(points),
      o = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), MAT.or);
    o.scale.z = 1.8;
    g.add(o);
    this.riders.push({ o, path, length: path.getLength(), start: this.riders.length * 9, once });
  }

  /** A box of thin lines around a blueprint. */
  addFrame(f: THREE.Object3D) {
    this.frames.push(f);
    this.note("box", f);
  }

  label(text: string, p: Vec3, { sub, deck = 0, lane = false, out = false, color, stamp, tall = false }: LabelStyle = {}) {
    const e = document.createElement("div");
    // White is a blueprint, orange is what goes in or out, and dark is all the rest.
    e.className = "lb" + (stamp ? "" : lane ? " lane" : " part") + (color ? " mc" : "");
    if (color) e.style.borderColor = color;
    e.textContent = text;
    if (sub) {
      e.appendChild(document.createElement("br"));
      e.append(sub);
    }
    this.plates.appendChild(e);
    this.labels.push({
      ...{ e, text, p, deck, lane, out, stamp, tall },
      ...{ v: new THREE.Vector3(), w: 0, h: 0, x: 0, y: 0, tx: 0, ty: 0, Y: 0, off: 0, on: false, lead: false },
    });
  }

  /** Give a blueprint in the model a plate with its name. at is the middle of its top in the group o, and size is its size on the ground. */
  nameStamp(name: string, o: THREE.Object3D, at: Vec3, size: number) {
    this.stamps.push({ name, o, at, size });
  }

  /** The viewer calls this when the model is complete, because the plates need the final places of the groups. */
  finish() {
    this.root.updateMatrixWorld(true);
    const n: Record<string, number> = {};
    this.stamps.forEach((s) => (n[s.name] = (n[s.name] || 0) + 1));
    this.stamps.forEach(({ name, o, at, size }) => this.label(name, o.localToWorld(new THREE.Vector3(...at)).toArray() as Vec3, { stamp: { size, n: n[name] } }));
  }

  dispose() {
    this.root.traverse((o) => {
      const { geometry } = o as THREE.Mesh;
      if (geometry && geometry !== itemShape) geometry.dispose();
    });
    this.labels.forEach((l) => l.e.remove());
  }

  /** Move the items, the lifts and the riders to their places. time is in seconds, and gap is the space between the decks. */
  pose(time: number, gap: number) {
    this.ups.forEach((g) => (g.position.y = gap));
    const lo = 1.6,
      hi = 12.6 + gap;
    this.lifts.forEach((l) => {
      l.sides.forEach((o) => {
        o.scale.y = hi - lo + 1;
        o.position.y = (hi + lo) / 2;
      });
      l.items.forEach((o, i) => {
        const u = (i / 4 + (time * 3) / (hi - lo)) % 1;
        o.position.y = lo + (l.down ? 1 - u : u) * (hi - lo) + 0.3;
      });
    });
    this.riders.forEach((r) => {
      const h = ((time * 7 + r.start) / (r.length + 8)) % 2,
        w = ((h < 1 ? h : r.once ? h - 1 : 2 - h) * (r.length + 8)) / r.length - 4 / r.length,
        u = Math.min(0.999, Math.max(0.001, w));
      r.o.position.copy(r.path.getPointAt(u));
      r.o.lookAt(r.o.position.clone().add(r.path.getTangentAt(u)));
      r.o.visible = w > 0 && w < 1;
    });
    this.items.forEach((r) => {
      const s = ((r.start + (time * 3) / r.length) % 1) * r.length;
      let i = 1;
      while (i < r.far.length - 1 && r.far[i] < s) i++;
      const u = (s - r.far[i - 1]) / (r.far[i] - r.far[i - 1] || 1),
        [a, b] = [r.path[i - 1], r.path[i]];
      r.o.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.35, a[2] + (b[2] - a[2]) * u);
    });
  }
}
