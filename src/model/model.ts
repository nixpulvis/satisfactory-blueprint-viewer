import * as THREE from "three";
import { MAT, beltMaterial } from "./materials.js";
import { merge } from "./merge.js";
import { pipelineJunction } from "./parts.js";
import { box, chain, ribbon, type Group, type Vec2, type Vec3 } from "./shapes.js";

/** The shape of the items on a belt. All models share it, thus nothing may dispose it. */
export const itemShape = new THREE.BoxGeometry(0.9, 0.7, 0.9);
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
  for (let i = 1; i < path.length; i++) far.push(far[i - 1] + Math.hypot(...path[i].map((v, k) => v - path[i - 1][k])));
  const length = far.at(-1)!;
  // A long belt has fewer items, because each one costs time to draw.
  return { path, far, length, n: Math.max(1, Math.min(60, Math.round(length / 3))) };
}

export interface BeltStyle {
  /** The mark of the belt, 1 to 6. It sets the color. */
  mark?: number;
  /** If items move on it. */
  moving?: boolean;
}

export interface PipeStyle {
  /** Small arrows on its top show the way of the fluid, from the first point to the last, because a pipe has no items on it. */
  arrows?: boolean;
}

/** A lift from one height to another, which does not change. */
export interface Lift extends BeltStyle {
  at: Vec2;
  bottom: number;
  top: number;
}

/** A lift that ends on the upper deck. Its top moves with that deck. */
export interface DeckLift extends BeltStyle {
  at: Vec2;
  /** The height of its lower end, in the lower part of the model. The usual one is the floor of the lower deck. */
  bottom?: number;
  /** The items go down. */
  down: boolean;
}

/** The plate with the name of a blueprint. */
export interface NameStamp {
  name: string;
  /** The middle of its top, in its group. */
  at: Vec3;
  /** Its size on the ground. */
  size: number;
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
  readonly lifts: { group: THREE.Group; sides: THREE.Mesh[]; items: THREE.Mesh[]; down: boolean; bottom: number }[] = [];
  /** The items that move on belts. Each entry is one part, also if it is for many belts. */
  readonly items: { o: THREE.InstancedMesh; paths: Vec3[][]; belts: Track[] }[] = [];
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
  pipe(group: Group, points: Vec3[], { arrows = false }: PipeStyle = {}) {
    const radius = 0.65,
      g = new THREE.Group(),
      up = new THREE.Vector3(0, 1, 0),
      path = points.map((p) => new THREE.Vector3(...p)).filter((p, i, all) => !i || p.distanceTo(all[i - 1]) > 0.01),
      ways = path.slice(1).map((p, i) => p.clone().sub(path[i]).normalize());
    this.note("pipe", group);
    ways.forEach((way, i) => {
      const [a, b] = [path[i], path[i + 1]],
        length = a.distanceTo(b),
        o = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 12), MAT.pipe);
      o.position.copy(a).lerp(b, 0.5);
      o.quaternion.setFromUnitVectors(up, way);
      g.add(o);
      if (i && way.dot(ways[i - 1]) < 0.999) pipelineJunction(g, { at: a.toArray() });
      // A pipe that goes up has no top to put an arrow on.
      if (!arrows || Math.abs(way.y) > 0.7) return;
      const n = Math.round(length / 6) || +(length >= 2);
      for (let k = 0; k < n; k++) {
        const arrow = new THREE.Group();
        arrow.position.copy(a).lerp(b, (k + 0.5) / n);
        arrow.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), way);
        for (const side of [-1, 1]) {
          const half = new THREE.Group();
          half.position.set(-0.2, radius, side * 0.28);
          half.rotation.y = (side * Math.PI) / 4;
          box(half, { size: [0.95, 0.12, 0.22], at: [0, 0, 0], material: MAT.dark });
          arrow.add(half);
        }
        g.add(arrow);
      }
    });
    merge(g);
    group.add(g);
  }

  /** The items of many belts as one part, which is much faster to draw than one part for each item. most is the limit for all belts together. */
  flow(group: Group, paths: Vec3[][], most = 2000) {
    const belts = paths.filter((p) => p.length > 1).map(trackOf),
      all = belts.reduce((sum, b) => sum + b.n, 0),
      few = Math.min(1, most / all);
    for (const b of belts) b.n = Math.max(1, Math.floor(b.n * few));
    if (!belts.length) return;
    const o = new THREE.InstancedMesh(
      itemShape,
      MAT.item,
      belts.reduce((sum, b) => sum + b.n, 0),
    );
    // The items move, thus the space that they took at first says nothing.
    o.frustumCulled = false;
    group.add(o);
    this.items.push({ o, paths, belts });
  }

  /** A lift to the upper deck. It gets longer when the decks move apart. */
  deckLift(group: Group, { at: [x, z], down, bottom = 1, ...style }: DeckLift) {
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
        const o = new THREE.Mesh(itemShape, MAT.item);
        lift.add(o);
        return o;
      });
    this.lifts.push({ group: lift, sides, items, down, bottom });
  }

  /** A lift that does not change. */
  lift(group: Group, { at: [x, z], bottom, top, ...style }: Lift) {
    this.noteBelt(group, style);
    const m = beltMaterial(style.mark ?? 1);
    [-0.85, 0.85].forEach((k) => box(group, { size: [0.25, top - bottom, 1.8], at: [x + k, (top + bottom) / 2, z], material: m }));
    if (!style.moving) return;
    for (let k = 0; k < 2; k++) {
      const o = new THREE.Mesh(itemShape, MAT.item);
      o.position.set(x, bottom + 1.5 + k * 2.2, z);
      group.add(o);
    }
  }

  /** A person that rides through a tube. once is true if the person does not come back. */
  rider(group: Group, points: Vec3[], once = false) {
    const path = chain(points),
      o = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), MAT.orange);
    o.scale.z = 1.8;
    group.add(o);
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

  /** Give a blueprint in the model a plate with its name. */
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

  dispose() {
    this.root.traverse((o) => {
      const { geometry } = o as THREE.Mesh;
      if (geometry && geometry !== itemShape) geometry.dispose();
    });
    for (const { o } of this.items) o.dispose();
    this.labels.forEach((l) => l.e.remove());
  }

  /** Move the items, the lifts and the riders to their places. time is in seconds, and gap is the space between the decks. */
  pose(time: number, gap: number) {
    this.ups.forEach((group) => (group.position.y = gap));
    const hi = 12.6 + gap;
    this.lifts.forEach((l) => {
      const lo = l.bottom + 0.6;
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
    for (const { o, belts } of this.items) {
      let k = 0;
      for (const { path, far, length, n } of belts)
        for (let j = 0; j < n; j++) {
          const s = ((j / n + (time * 3) / length) % 1) * length;
          let i = 1;
          while (i < far.length - 1 && far[i] < s) i++;
          const u = (s - far[i - 1]) / (far[i] - far[i - 1] || 1),
            [a, b] = [path[i - 1], path[i]];
          o.setMatrixAt(k++, PLACE.makeTranslation(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.35, a[2] + (b[2] - a[2]) * u));
        }
      o.instanceMatrix.needsUpdate = true;
    }
  }
}
