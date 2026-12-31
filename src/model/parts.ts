// The buildings and the parts of the game that are not machines: generators, stations, tubes, signs, rails, lamps and more.
// Each function adds one part to a group. The sizes are in meters, and y is up.
import * as THREE from "three";
import { LINE, MATERIALS, beltMaterial, signMaterial } from "./materials.js";
import { ORIGIN, beam, box, cylinder, chain, drum, extrude, turned, type Group, type Turned, type Vec2, type Vec3 } from "./shapes.js";

type Place = Pick<Turned, "at">;
/** A direction on the ground: 0 is +x, 1 is +z, 2 is -x and 3 is -z. */
export type Direction = 0 | 1 | 2 | 3;

/** A pipeline junction, a cube of 2 m. at is its middle. It joins up to four pipes, and it is the only exact corner of 90 degrees for a pipe. */
export function pipelineJunction(group: Group, { at = ORIGIN }: Place = {}) {
  box(group, { size: [2, 2, 2], at, material: MATERIALS.steel, edges: true });
}

/** Half the size of the head of a lift, which is a cube of 2 m. */
const LIFT_HEAD = 1;
/** The head of a conveyor lift, at its top or at its bottom. Items go in or out through its mouth. */
export interface LiftHead {
  /** The place on the axis of the lift where a belt joins it. */
  at: Vec3;
  /** The direction out of the mouth. */
  way: Vec2;
  end: "top" | "bottom";
  /** How far the mouth reaches from the axis, up to the machine that the lift joins. */
  reach?: number;
  mark?: number;
}
/** Draw the head of a lift. Its corner at the back is cut, as in the game. */
export function liftHead(group: Group, { at, way: [dx, dz], end, reach = LIFT_HEAD, mark = 1 }: LiftHead) {
  const h = turned(group, { at, turns: Math.atan2(-dz, dx) / (Math.PI / 2) }),
    r = LIFT_HEAD,
    up = end === "top" ? 1 : -1,
    corners: [number, number][] = [
      [r, -r],
      [r, r],
      [-r / 4, r],
      [-r, r / 4],
      [-r, -r],
    ],
    far = Math.max(reach, r + 0.08);
  extrude(h, { corners: corners.map(([x, y]) => [x, up * y]), width: 2 * r, material: beltMaterial(mark), edges: true });
  box(h, { size: [far - r, 1.5, 1.5], at: [(far + r) / 2, 0, 0], material: MATERIALS.dark });
}

/** A coal generator, 10 x 26 m. The two ports are on the front, 11 m from the center. */
export function coalGenerator(group: Group, { at, turns }: Turned = {}) {
  const h = turned(group, { at, turns });
  box(h, { size: [10, 1, 26], at: [0, 0.5, -0.5], material: MATERIALS.dark });
  box(h, { size: [9.8, 8, 14.5], at: [0, 5, -6.2], material: MATERIALS.generator, edges: true });
  box(h, { size: [8, 3.8, 11], at: [0, 2.9, 6.6], material: MATERIALS.generator, edges: true });
  drum(h, { radius: 1.3, bottom: 9, top: 31.4, at: [2.8, -8.75], material: MATERIALS.generator });
  drum(h, { radius: 1.45, bottom: 31.4, top: 32, at: [2.8, -8.75], material: MATERIALS.dark });
  // The belt at +2 and the pipe at -2 go into the low end. The power line joins the high end, 13.1 m behind the middle. A save shows it.
  [-2, 2].forEach((k) => box(h, { size: [2.4, 2.4, 0.4], at: [k, 1.6, 12.1], material: MATERIALS.dark }));
}

/** A fuel generator, 20 x 20 m with cut corners. The one port is on the front. */
export function fuelGenerator(group: Group, { at, turns }: Turned = {}) {
  const h = turned(group, { at, turns });
  drum(h, { radius: 10.6, bottom: 0, top: 1, at: [0, 0], material: MATERIALS.dark, sides: 8 });
  drum(h, { radius: 10.4, bottom: 1, top: 5.5, at: [0, 0], material: MATERIALS.generator, sides: 8 });
  drum(h, { radius: 7, bottom: 5.5, top: 11, at: [0, 0], material: MATERIALS.generator, sides: 8 });
  drum(h, { radius: 1.2, bottom: 11, top: 26, at: [0, 0], material: MATERIALS.generator });
  drum(h, { radius: 3.2, bottom: 14.6, top: 16.6, at: [0, 0], material: MATERIALS.generator });
  drum(h, { radius: 1.35, bottom: 26, top: 26.6, at: [0, 0], material: MATERIALS.dark });
  box(h, { size: [2.4, 2.4, 0.6], at: [0, 1.75, -9.8], material: MATERIALS.dark });
}

/** A miner, 6 x 14 m. It is at the place of its node, and the belt comes out toward +z. The tower is at the back. The mark changes the heights a little. */
export function miner(group: Group, { at: [x, y, z] = ORIGIN, mark = 1 }: Place & { mark?: 1 | 2 | 3 } = {}) {
  const low = mark === 3 ? 6 : 4,
    top = [16.3, 17.5, 17.5][mark - 1],
    s = blocksAt(group, [x, y, z]);
  s(-3, 0, -5, 3, 0.8, 9, MATERIALS.dark);
  s(-2.8, 0.8, 4.4, 2.8, low, 8.8, MATERIALS.steel);
  s(-3, 0.8, -5, 3, low, 4.4, MATERIALS.steel);
  s(-2.6, low, -4.6, 2.6, top - 2, 3.6, MATERIALS.steel);
  s(-2.75, low + 3.5, -4.75, 2.75, low + 4.7, 3.75, MATERIALS.orange);
  s(-1.9, top - 2, -3.8, 1.9, top, 2.6, MATERIALS.steel);
  s(0.8, top, -0.3, 1.8, 18.2, 0.7, MATERIALS.dark);
  s(-1.2, 0.8, 8.5, 1.2, 3, 9, MATERIALS.dark);
}

/** A Large Fan, 4 x 4 x 2 m, that looks toward +z. It is at its middle. */
export function fan(group: Group, { at: [x, y, z] = ORIGIN }: Place = {}) {
  box(group, { size: [4, 4, 1.4], at: [x, y, z - 0.3], material: MATERIALS.slate, edges: true });
  const o = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.5, 24), MATERIALS.dark),
    r = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.14, 8, 28), MATERIALS.orange);
  o.rotation.x = Math.PI / 2;
  o.position.set(x, y, z + 0.25);
  r.position.set(x, y, z + 0.5);
  group.add(o, r);
  [0, 1, 2].forEach((k) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.55, 0.12), MATERIALS.post);
    b.position.set(x, y, z + 0.55);
    b.rotation.z = (k * Math.PI) / 3 + 0.3;
    group.add(b);
  });
}

/** A water extractor, 20 x 18 m. The port is on the front. */
export function waterExtractor(group: Group, { at, turns }: Turned = {}) {
  const h = turned(group, { at, turns });
  box(h, { size: [20, 1.4, 18], at: [0, 0.3, 4], material: MATERIALS.dark });
  box(h, { size: [19, 2, 17], at: [0, 2, 4], material: MATERIALS.extractor, edges: true });
  box(h, { size: [9.5, 8, 11], at: [-0.25, 7, 0.6], material: MATERIALS.extractor, edges: true });
  [-6, 6].forEach((k) => drum(h, { radius: 2.6, bottom: 3, top: 7, at: [k, 9], material: MATERIALS.extractor }));
}

/** Gives a function that draws boxes from one corner to the other, seen from a place. */
export const blocksAt =
  (group: Group, [x, y, z]: Vec3 = ORIGIN) =>
  (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, material: THREE.Material, edges = true) =>
    box(group, { size: [x1 - x0, y1 - y0, z1 - z0], at: [x + (x0 + x1) / 2, y + (y0 + y1) / 2, z + (z0 + z1) / 2], material, edges });

/** A box from one corner to the other. */
export function block(group: Group, { from, to, material }: { from: Vec3; to: Vec3; material: THREE.Material }) {
  blocksAt(group)(...from, ...to, material, material !== MATERIALS.light && to[1] - from[1] > 0.15);
}

/** A hypertube along straight lines, or along a curve of its own. */
export function hypertube(group: Group, { points, path = chain(points) }: { points: Vec3[]; path?: THREE.Curve<THREE.Vector3> }) {
  const L = path.getLength();
  group.add(new THREE.Mesh(new THREE.TubeGeometry(path, Math.ceil(L * 1.5), 1, 14), MATERIALS.tube));
  const n = Math.max(2, Math.round(L / 3));
  for (let i = 0; i <= n; i++) {
    const u = Math.min(0.999, Math.max(0.001, i / n)),
      o = new THREE.Mesh(new THREE.TorusGeometry(1.03, 0.09, 6, 20), MATERIALS.dark),
      a = path.getPointAt(u);
    o.position.copy(a);
    o.lookAt(a.clone().add(path.getTangentAt(u)));
    group.add(o);
  }
}

/** A Hypertube Entrance: an open cylinder with a ring around its mouth. The tube leaves it to +z. It is less than 1.5 m around its middle, to stay above the floor. */
export function hypertubeEntrance(group: Group, { at = ORIGIN }: Place = {}) {
  const h = turned(group, { at }),
    body = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.2, 28, 1, true), MATERIALS.orange),
    mouth = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.15, 8, 28), MATERIALS.dark);
  body.rotation.x = Math.PI / 2;
  body.position.z = -0.4;
  mouth.position.z = -1.5;
  h.add(body, mouth);
}

/**
 * A hole in a floor, for a conveyor lift, a pipe or a hypertube: a square frame, or a round one, that shows at both sides of the floor.
 * at is the middle of the floor, and thickness is how thick the floor is.
 */
export function floorHole(group: Group, { at = ORIGIN, joins, thickness = 1 }: Place & { joins: "lift" | "pipe" | "hypertube"; thickness?: number }) {
  const h = turned(group, { at }),
    half = thickness / 2;
  if (joins === "lift") {
    // The dark middle looks like a hole. The lift goes through it.
    box(h, { size: [2.4, thickness + 0.1, 2.4], at: ORIGIN, material: MATERIALS.dark });
    for (const side of [-1, 1])
      for (const k of [-1, 1]) {
        const y = side * (half + 0.12);
        box(h, { size: [3, 0.36, 0.3], at: [0, y, k * 1.35], material: MATERIALS.steel, edges: true });
        box(h, { size: [0.3, 0.36, 2.4], at: [k * 1.35, y, 0], material: MATERIALS.steel, edges: true });
      }
    return;
  }
  const [radius, material] = joins === "pipe" ? [1.1, MATERIALS.orange] : [1.5, MATERIALS.steel];
  for (const side of [-1, 1]) {
    cylinder(h, { radius, height: 0.3, at: [0, side * (half + 0.1), 0], material });
    cylinder(h, { radius: radius - 0.3, height: 0.1, at: [0, side * (half + 0.23), 0], material: MATERIALS.dark });
  }
}

/** A Hypertube Regulator. ax is the axis of the tube. */
export function hypertubeRegulator(group: Group, { at: [x, y, z] = ORIGIN, axis }: Place & { axis: "x" | "y" }) {
  const h = new THREE.Group(),
    c = (r: number, a: number, b: number, m: THREE.Material) => {
      const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, b - a, 24), m);
      q.position.y = (a + b) / 2;
      h.add(q);
    };
  c(1.32, -1.2, 1.2, MATERIALS.dark);
  c(1.45, -1.35, -0.95, MATERIALS.orange);
  c(1.45, 0.95, 1.35, MATERIALS.orange);
  c(1.38, -0.12, 0.12, MATERIALS.light);
  h.position.set(x, y, z);
  if (axis === "x") h.rotation.z = Math.PI / 2;
  group.add(h);
}

/** The openings of the junction with three equal ways, 120 degrees apart. */
export const THREE_WAYS: Vec3[] = [
  [0, 0, 1],
  [0.87, 0, -0.5],
  [-0.87, 0, -0.5],
];

/** A branch or a junction: one short, thick tube for each opening. */
export function hypertubeJunction(group: Group, { at: [x, y, z] = ORIGIN, openings = THREE_WAYS }: Place & { openings?: Vec3[] } = {}) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(1.2, 18, 12), MATERIALS.orange);
  o.position.set(x, y, z);
  group.add(o);
  openings.forEach((d) => {
    const v = new THREE.Vector3(...d),
      h = new THREE.Group(),
      add = (r: number, a: number, b: number, m: THREE.Material) => {
        const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, b - a, 20), m);
        q.rotation.x = Math.PI / 2;
        q.position.z = (a + b) / 2;
        h.add(q);
      };
    add(1.2, 0, 2.1, MATERIALS.orange);
    add(1.38, 2.1, 2.5, MATERIALS.slate);
    const w = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 1.9), MATERIALS.dark);
    w.position.set(0, 1.2, 1.05);
    h.add(w);
    h.position.set(x, y, z);
    h.lookAt(new THREE.Vector3(x, y, z).add(v));
    group.add(h);
  });
}

/** way is 0 for a tube along x, 1 for a tube along z, and 2 for a tube that goes up. */
export function ring(group: Group, { at: [x, y, z] = ORIGIN, axis = "x", material }: Place & { axis?: "x" | "y" | "z"; material: THREE.Material }) {
  const o = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.28, 8, 24), material);
  if (axis === "y") o.rotation.x = Math.PI / 2;
  else o.rotation.y = axis === "z" ? 0 : Math.PI / 2;
  o.position.set(x, y, z);
  group.add(o);
}

/** A Straight Arrow, a pattern in the middle of one foundation. y is the top of the foundation, and d is the direction: 0 = +x, 1 = +z, 2 = -x, 3 = -z. */
export function arrow(group: Group, { at: [x, y, z] = ORIGIN, direction = 0 }: Place & { direction?: Direction } = {}) {
  const h = turned(group, { at: [x, y + 0.03, z], turns: -direction });
  box(h, { size: [3.4, 0.04, 0.8], at: [-0.6, 0, 0], material: MATERIALS.orange });
  [-1, 1].forEach((k) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 0.8), MATERIALS.orange);
    o.position.set(0.95, 0, k * 0.72);
    o.rotation.y = (k * Math.PI) / 4;
    h.add(o);
  });
}

/** A sign with a text on its front. The front is toward +x or +z. */
export function sign(group: Group, { at: [x, y, z] = ORIGIN, width, height, text, facing = "x" }: Place & { width: number; height: number; text: string; facing?: "x" | "z" }) {
  const across = facing === "x",
    front = new THREE.Mesh(new THREE.PlaneGeometry(width, height), signMaterial(text, width / height));
  if (across) front.rotation.y = Math.PI / 2;
  front.position.set(x + (across ? 0.13 : 0), y, z + (across ? 0 : 0.13));
  group.add(front);
  box(group, { size: across ? [0.24, height + 0.2, width + 0.2] : [width + 0.2, height + 0.2, 0.24], at: [x, y, z], material: MATERIALS.dark });
}

/** A railing between two places at the same height, along x or z. */
export function railing(group: Group, { from: [x0, y, z0], to: [x1, , z1] }: { from: Vec3; to: Vec3 }) {
  const L = Math.hypot(x1 - x0, z1 - z0),
    n = Math.max(1, Math.round(L / 4)),
    X = x1 !== x0;
  for (let i = 0; i <= n; i++) box(group, { size: [0.14, 1.1, 0.14], at: [x0 + ((x1 - x0) * i) / n, y + 0.55, z0 + ((z1 - z0) * i) / n], material: MATERIALS.post });
  box(group, { size: [X ? L : 0.16, 0.1, X ? 0.16 : L], at: [(x0 + x1) / 2, y + 1.12, (z0 + z1) / 2], material: MATERIALS.orange });
  box(group, { size: [X ? L : 0.05, 0.8, X ? 0.05 : L], at: [(x0 + x1) / 2, y + 0.6, (z0 + z1) / 2], material: MATERIALS.glass });
}

/** A ladder that goes up from at, with its back at -x. */
export function ladder(group: Group, { at: [x, y, z] = ORIGIN, height, turns }: Turned & { height: number }) {
  const g = turned(group, { at: [x, y, z], turns });
  for (const side of [-0.35, 0.35]) box(g, { size: [0.1, height, 0.1], at: [0, height / 2, side], material: MATERIALS.orange });
  for (let step = 0.25; step < height; step += 0.5) box(g, { size: [0.06, 0.06, 0.6], at: [0, step, 0], material: MATERIALS.post });
}

/** The width of a Personnel Elevator, and the height of one of its stops. */
const SHAFT = 8,
  STOP = 4;
/** The shaft of a Personnel Elevator, with its cabin at the bottom: a post at each corner, and a ring each 4 m. at is the middle of its bottom. */
export function elevatorShaft(group: Group, { at, turns, height }: Turned & { height: number }) {
  const g = turned(group, { at, turns }),
    half = SHAFT / 2,
    thick = 0.5,
    side = half - thick / 2;
  for (const x of [-side, side]) for (const z of [-side, side]) box(g, { size: [thick, height, thick], at: [x, height / 2, z], material: MATERIALS.slate, edges: true });
  for (let y = STOP; y <= height; y += STOP)
    for (const v of [-side, side]) {
      box(g, { size: [SHAFT - 2 * thick, 0.3, thick], at: [0, y - 0.15, v], material: MATERIALS.slate });
      box(g, { size: [thick, 0.3, SHAFT - 2 * thick], at: [v, y - 0.15, 0], material: MATERIALS.slate });
    }
  for (const y of [0.15, STOP - 0.9]) box(g, { size: [6, 0.3, 6], at: [0, y, 0], material: MATERIALS.orange, edges: true });
  for (const x of [-2.85, 2.85]) for (const z of [-2.85, 2.85]) box(g, { size: [0.3, STOP - 1.2, 0.3], at: [x, STOP / 2 - 0.4, z], material: MATERIALS.orange });
}

/** A floor stop of a Personnel Elevator, with its door at +x. at is the middle of its bottom. */
export function elevatorStop(group: Group, { at, turns }: Turned = {}) {
  const g = turned(group, { at, turns }),
    out = SHAFT / 2,
    b = blocksAt(g);
  // The two parts of the door, and the wall around it.
  for (const s of [-1, 1]) {
    b(out - 0.3, 0, Math.min(s * 1.4, s * out), out, STOP, Math.max(s * 1.4, s * out), MATERIALS.slate);
    b(out - 0.25, 0, Math.min(0, s * 1.4), out - 0.1, 3, Math.max(0, s * 1.4), MATERIALS.orange);
  }
  b(out - 0.3, 3, -1.4, out, STOP, 1.4, MATERIALS.slate);
}

/** A railway along a list of points: two rails on ties. */
export function railway(group: Group, { points }: { points: Vec3[] }) {
  const c = chain(points),
    L = c.getLength(),
    n = Math.round(L / 1.6),
    ties = new THREE.InstancedMesh(new THREE.BoxGeometry(4.6, 0.25, 0.7), MATERIALS.dark, n),
    o = new THREE.Object3D(),
    side: Vec3[][] = [[], []];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n,
      a = c.getPointAt(u);
    o.position.set(a.x, a.y + 0.13, a.z);
    o.lookAt(o.position.clone().add(c.getTangentAt(u)));
    o.updateMatrix();
    ties.setMatrixAt(i, o.matrix);
  }
  group.add(ties);
  const k = points.length > 2 ? 24 : 1;
  for (let i = 0; i <= k; i++) {
    const u = Math.min(0.9999, Math.max(0.0001, i / k)),
      a = c.getPointAt(u),
      t = c.getTangentAt(u);
    side.forEach((s, j) => s.push([a.x + (j ? 1 : -1) * 1.5 * t.z, a.y + 0.4, a.z - (j ? 1 : -1) * 1.5 * t.x]));
  }
  side.forEach((s) => group.add(new THREE.Mesh(new THREE.TubeGeometry(chain(s), k * 2, 0.2, 6), MATERIALS.steel)));
}

/** A train station or a platform, 16 m along the track and 34 m across. The openings are on the back. */
export function trainPlatform(group: Group, { at, turns, kind = "station" }: Turned & { kind?: "station" | "item" | "fluid" } = {}) {
  const h = turned(group, { at, turns }),
    st = kind === "station";
  railway(h, {
    points: [
      [-8, 0, 0],
      [8, 0, 0],
    ],
  });
  [-1, 1].forEach((k) => box(h, { size: [15.8, 1, 13.4], at: [0, 0.5, k * 10.2], material: MATERIALS.dark }));
  if (st) {
    [-1, 1].forEach((k) => {
      box(h, { size: [15.8, 3.4, 9], at: [0, 2.7, k * 12.2], material: MATERIALS.platform, edges: true });
      [-6.5, 6.5].forEach((u) => box(h, { size: [1.2, 13, 1.2], at: [u, 10.9, k * 15.6], material: MATERIALS.platform, edges: true }));
    });
    box(h, { size: [15.8, 1.4, 34], at: [0, 18, 0], material: MATERIALS.roof, edges: true });
    box(h, { size: [15.9, 0.7, 34.1], at: [0, 19, 0], material: MATERIALS.orange, edges: true });
    return;
  }
  if (kind === "fluid") [-3.7, 3.7].forEach((u) => drum(h, { radius: 3.4, bottom: 1, top: 10, at: [u, 12.6], material: MATERIALS.extractor }));
  else box(h, { size: [13, 8, 8.4], at: [0, 5, 12.4], material: MATERIALS.platform, edges: true });
  box(h, { size: [15, 3.4, 5], at: [0, 2.7, -13.6], material: MATERIALS.platform, edges: true });
  [-6.8, 6.8].forEach((u) => {
    [-10, 7].forEach((w) => box(h, { size: [0.9, 12, 0.9], at: [u, 7, w], material: MATERIALS.slate, edges: true }));
    box(h, { size: [0.9, 0.9, 18], at: [u, 13, -1.5], material: MATERIALS.slate, edges: true });
  });
  box(h, { size: [14.5, 0.9, 2.4], at: [0, 13, 0], material: MATERIALS.orange, edges: true });
  [-3, 3].forEach((u) => [1, 5].forEach((v) => box(h, { size: [2, 1.6, 0.6], at: [u, v, 16.8], material: MATERIALS.dark })));
}

/** An industrial storage container, 5 x 11 x 8 m. */
export function industrialContainer(group: Group, { at: [x, y, z] = ORIGIN }: Place = {}) {
  box(group, { size: [5, 8, 10.6], at: [x, y + 4, z], material: MATERIALS.orange, edges: true });
  [-3.4, 0, 3.4].forEach((k) => box(group, { size: [5.15, 8.1, 0.5], at: [x, y + 4.05, z + k], material: MATERIALS.dark }));
  [-1, 1].forEach((k) => [1, 5].forEach((v) => box(group, { size: [2.2, 1.8, 0.5], at: [x, y + v, z + k * 5.3], material: MATERIALS.dark })));
}

/** An AWESOME Sink. x and z are those of its input and of its middle. The body is a simple shape with the real size. */
export function awesomeSink(group: Group, { at: [x, y, z] = ORIGIN }: Place = {}) {
  const m = x - 2;
  box(group, { size: [16, 1, 14], at: [m, y + 0.5, z], material: MATERIALS.dark, edges: true });
  box(group, { size: [14, 8.5, 11.5], at: [m, y + 5.2, z + 0.75], material: MATERIALS.slate, edges: true });
  box(group, { size: [14.3, 1.4, 11.8], at: [m, y + 7.6, z + 0.75], material: MATERIALS.orange, edges: true });
  drum(group, { radius: 3.4, bottom: y + 9.4, top: y + 21, at: [m, z + 0.75], material: MATERIALS.slate });
  drum(group, { radius: 3.7, bottom: y + 21, top: y + 24, at: [m, z + 0.75], material: MATERIALS.orange });
  box(group, { size: [3, 2.6, 0.5], at: [x, y + 1.6, z - 5], material: MATERIALS.dark, edges: true });
}

/**
 * The Space Elevator, 48.5 x 53 m on the ground. In the game it goes up to the sky, and here it stops at 52 m, just above its arms. x and z are those of the tower, and the front is toward +x. Its six inputs are 12, 15 and
 * 18 m in front of the tower, three at each side, and look away from it: SPACE_ELEVATOR_INPUTS has them. Three arms hold the tower.
 */
export function spaceElevator(group: Group, { at: [x, y, z] = ORIGIN }: Place = {}) {
  const s = blocksAt(group, [x, y, z]);
  drum(group, { radius: 11, bottom: y, top: y + 1, at: [x, z], material: MAT.dark });
  // One arm is at the back, and the other two are above the inputs. Each one stands on a part of the base.
  s(-22, 0, -7, -8, 5.5, 7, MAT.slate);
  for (const side of [-1, 1]) {
    const base = (x0: number, x1: number, up: number, near: number, far: number) =>
      box(group, { size: [x1 - x0, up, far - near], at: [x + (x0 + x1) / 2, y + up / 2, z + (side * (near + far)) / 2], material: MAT.slate, edges: true });
    base(3, 26.5, 5.5, 7, 20);
    // The belts go in between these two.
    base(3, 10, 4, 20, 26.5);
    base(20, 26.5, 4, 20, 26.5);
    for (const [ix, iy, iz] of SPACE_ELEVATOR_INPUTS) if (iz * side > 0) box(group, { size: [2.2, 1.8, 0.5], at: [x + ix, y + iy, z + iz], material: MAT.dark });
  }
  for (const angle of [Math.PI, Math.PI / 3, -Math.PI / 3]) {
    const point = (far: number, up: number): Vec3 => [x + far * Math.cos(angle), y + up, z + far * Math.sin(angle)],
      [foot, elbow, hand, grip] = [point(17, 5.5), point(20, 27), point(8, 37), point(4.5, 50)];
    beam(group, { from: foot, to: elbow, width: 4, material: MAT.slate });
    beam(group, { from: elbow, to: hand, width: 3.6, material: MAT.orange });
    beam(group, { from: hand, to: grip, width: 3, material: MAT.orange });
  }
  drum(group, { radius: 2.4, bottom: y + 1, top: y + 52, at: [x, z], material: MAT.steel });
}
/** The belt inputs of a Space Elevator, as the building sees them: three at each side, the front one first. Those with z above 0 look toward +z. */
export const SPACE_ELEVATOR_INPUTS: readonly Vec3[] = [18, 15, 12, 12, 15, 18].map((x, i) => [x, 1, i < 3 ? -20 : 20]);

/**
 * The HUB, 14 x 26 m. x and z are those of its origin, and the front is toward -x. The large parts are at the places of the solid boxes in the game file.
 * The cabin is in the middle, the platform is above the burners at -z, and the shuttle stands at +z between two arms. The shuttle is a simple shape.
 */
export function hub(group: Group, { at: [x, y, z] = ORIGIN }: Place = {}) {
  const s = blocksAt(group, [x, y, z]);
  s(-7, 0, -12.8, 5.6, 0.6, 12.8, MATERIALS.dark);
  s(-4.5, 1.2, -8.7, 5.1, 4.8, 0, MATERIALS.steel);
  s(-4.6, 4.9, -8.9, 5.2, 5.5, 0.4, MATERIALS.orange);
  s(-4.7, 1.3, -5.9, -4.5, 3.9, -4, MATERIALS.light);
  [-1.9, 1.9].forEach((k) => s(k - 1.4, 0.6, -12.3, k + 1.4, 3.4, -9.7, MATERIALS.generator));
  s(-4.2, 8.1, -12.1, 4.2, 8.4, -7.3, MATERIALS.slate);
  [-4.1, 4.1].forEach((k) => [-11.9, -7].forEach((q) => s(k - 0.25, 0.6, q - 0.25, k + 0.25, 8.1, q + 0.25, MATERIALS.post)));
  s(-4.9, 0.9, -8.2, -4.3, 8.4, -7.6, MATERIALS.orange);
  s(-4.3, 0.6, 4.8, 4.3, 5, 9, MATERIALS.slate);
  s(-4.3, 4.2, 0, 4.3, 4.8, 5.8, MATERIALS.slate);
  [-3.4, 3.4].forEach((k) => (s(k - 0.4, 5, 5, k + 0.4, 9, 11, MATERIALS.post), s(k - 0.3, 9, 7.4, k + 0.3, 15.5, 9.4, MATERIALS.orange)));
  drum(group, { radius: 2.2, bottom: y + 5.4, top: y + 8, at: [x, z + 8.4], material: MATERIALS.dark });
  drum(group, { radius: 2.7, bottom: y + 8, top: y + 23, at: [x, z + 8.4], material: MATERIALS.steel });
  drum(group, { radius: 2.75, bottom: y + 17, top: y + 18.4, at: [x, z + 8.4], material: MATERIALS.orange });
  drum(group, { radius: 1.7, bottom: y + 23, top: y + 28, at: [x, z + 8.4], material: MATERIALS.steel });
}

/** A Dimensional Depot Uploader, 5 x 9 m, with its opening at the end with the larger z. The game shows the glow behind a window. */
export function dimensionalDepot(group: Group, { at: [x, y, z] = ORIGIN }: Place = {}) {
  box(group, { size: [5, 4.4, 9], at: [x, y + 2.2, z], material: MATERIALS.slate, edges: true });
  box(group, { size: [5.1, 2.2, 4.6], at: [x, y + 2.5, z], material: MATERIALS.alien });
  box(group, { size: [2.2, 1.8, 0.3], at: [x, y + 1, z + 4.5], material: MATERIALS.dark });
}

/** An industrial fluid buffer, 14 x 14 x 12 m. */
export function fluidBuffer(group: Group, { at: [x, y, z] = ORIGIN }: Place = {}) {
  drum(group, { radius: 6.9, bottom: y, top: y + 1, at: [x, z], material: MATERIALS.dark });
  drum(group, { radius: 6.7, bottom: y + 1, top: y + 11, at: [x, z], material: MATERIALS.extractor });
  drum(group, { radius: 4, bottom: y + 11, top: y + 12, at: [x, z], material: MATERIALS.dark });
}

/** An engine or a freight car, 16 m long with the gap. */
export function trainCar(group: Group, { at: [x, y, z] = ORIGIN, engine = false }: Place & { engine?: boolean } = {}) {
  box(group, { size: [15, 0.8, 4.4], at: [x, y + 1.3, z], material: MATERIALS.dark });
  [-5, 5].forEach((k) => box(group, { size: [3, 0.9, 3.6], at: [x + k, y + 0.8, z], material: MATERIALS.dark }));
  if (engine) {
    box(group, { size: [13, 4.2, 4.6], at: [x - 0.8, y + 3.8, z], material: MATERIALS.orange, edges: true });
    box(group, { size: [2, 2.6, 4.4], at: [x + 6.6, y + 3, z], material: MATERIALS.orange, edges: true });
    box(group, { size: [0.3, 1.4, 3.8], at: [x + 5.8, y + 5, z], material: MATERIALS.glassFloor });
  } else box(group, { size: [14, 4, 4.8], at: [x, y + 3.8, z], material: MATERIALS.steel, edges: true });
}

/**
 * A signal on a joint. dir is the direction of the train, in quarter turns from x to z. The signal stands on the right side of the track.
 * A block signal has one light, and a path signal has two.
 */
export function trainSignal(group: Group, { at: [x, y, z] = ORIGIN, kind = "block", direction = 0 }: Place & { kind?: "block" | "path"; direction?: Direction } = {}) {
  const X = x + [0, -3.4, 0, 3.4][direction],
    Z = z + [3.4, 0, -3.4, 0][direction];
  box(group, { size: [0.35, 6, 0.35], at: [X, y + 3, Z], material: MATERIALS.post });
  box(group, { size: [1.3, kind === "path" ? 3 : 1.7, 1.3], at: [X, y + 6.4, Z], material: MATERIALS.dark });
  (kind === "path" ? [0.7, -0.7] : [0]).forEach((k) =>
    box(group, { size: [1.4, 0.8, 1.4], at: [X, y + 6.4 + k, Z], material: kind === "path" ? MATERIALS.light : MATERIALS.orange }),
  );
}

/** A pillar support: a square block that is w0 wide at its base and w1 wide at its top. */
export function pillarSupport(
  group: Group,
  { at: [x, y, z] = ORIGIN, height, bottomWidth, topWidth, material }: Place & { height: number; bottomWidth: number; topWidth: number; material: THREE.Material },
) {
  const q = new THREE.CylinderGeometry(topWidth * Math.SQRT1_2, bottomWidth * Math.SQRT1_2, height, 4, 1).toNonIndexed();
  q.computeVertexNormals();
  const o = new THREE.Mesh(q, material),
    e = new THREE.LineSegments(new THREE.EdgesGeometry(q), LINE.edge);
  [o, e].forEach((k) => (k.position.set(x, y + height / 2, z), (k.rotation.y = Math.PI / 4), group.add(k)));
}

/** A ruler: a vertical line with a short bar at each height in ys. */
export function ruler(group: Group, { at: [x, z], heights }: { at: Vec2; heights: number[] }) {
  const y0 = heights[0],
    y1 = heights.at(-1)!;
  box(group, { size: [0.22, y1 - y0, 0.22], at: [x, (y0 + y1) / 2, z], material: MATERIALS.steel });
  heights.forEach((y) => box(group, { size: [2.4, 0.22, 0.22], at: [x + 0.6, y, z], material: MATERIALS.steel }));
}

/** A street light. The pole goes back near its top, and then a long arm goes forward in the direction d: 0 = +x, 1 = +z, 2 = -x, 3 = -z. The sizes are from the game file. */
export function streetLight(group: Group, { at: [x, y, z] = ORIGIN, direction = 0 }: Place & { direction?: Direction } = {}) {
  const [a, b] = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ][direction],
    at = (k: number, up: number): Vec3 => [x + a * k, y + up, z + b * k];
  beam(group, { from: at(0, 0), to: at(0, 7.9), width: 0.4, material: MATERIALS.post });
  beam(group, { from: at(0, 7.8), to: at(-1.6, 9.4), width: 0.4, material: MATERIALS.post });
  beam(group, { from: at(-1.6, 9.4), to: at(6, 10.3), width: 0.35, material: MATERIALS.post });
  // The insulator where the power lines join it.
  cylinder(group, { radius: 0.3, height: 0.7, at: at(-1.85, 9.3), material: MATERIALS.dark });
  box(group, { size: [a ? 1.3 : 0.7, 0.35, a ? 0.7 : 1.3], at: at(6.4, 10.2), material: MATERIALS.light });
}

/** A wall mounted flood light that points straight down. z is the front of the wall, and the light goes forward to +z. The sizes are from the game file. */
export function floodlight(group: Group, { at: [x, y, z] = ORIGIN }: Place = {}) {
  box(group, { size: [1.6, 1.4, 0.4], at: [x, y, z + 0.2], material: MATERIALS.post });
  box(group, { size: [0.5, 0.3, 1.4], at: [x, y - 0.3, z + 1], material: MATERIALS.post });
  box(group, { size: [7.8, 0.6, 3.5], at: [x, y - 0.3, z + 3.3], material: MATERIALS.dark });
  box(group, { size: [7.2, 0.12, 2.9], at: [x, y - 0.66, z + 3.3], material: MATERIALS.light });
}

/** A power pole. height is the top of the black insulator, where the power lines end. They hang down from there beside its small plate. */
export function powerPole(group: Group, { at: [x, y, z] = ORIGIN, height }: Place & { height: number }) {
  const foot = height - 0.9;
  box(group, { size: [0.4, foot, 0.4], at: [x, y + foot / 2, z], material: MATERIALS.power });
  box(group, { size: [1, 0.3, 1], at: [x, y + height - 0.75, z], material: MATERIALS.power });
  cylinder(group, { radius: 0.32, height: 0.6, at: [x, y + height - 0.3, z], material: MATERIALS.dark });
}

/** A wall outlet. d is the axis that it points along. */
export function wallOutlet(group: Group, { at: [x, y, z] = ORIGIN, axis }: Place & { axis?: "x" | "y" | "z" } = {}) {
  box(group, { size: [axis === "x" ? 0.4 : 0.8, 0.8, axis === "z" ? 0.4 : 0.8], at: [x, y, z], material: MATERIALS.power });
}

export interface Wire {
  from: Vec3;
  to: Vec3;
  radius?: number;
}
/** The curve of a power line that hangs between two places. */
export function wireCurve({ from, to }: Pick<Wire, "from" | "to">) {
  const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)],
    middle = a.clone().add(b).divideScalar(2);
  middle.y -= Math.min(3, Math.hypot(b.x - a.x, b.z - a.z) * 0.08);
  return new THREE.QuadraticBezierCurve3(a, middle, b);
}
/** The shape of a power line that hangs between two places, or nothing if they are at the same place. */
export function wireShape({ from, to, radius = 0.08 }: Wire): THREE.TubeGeometry | undefined {
  const curve = wireCurve({ from, to });
  if (curve.v0.distanceTo(curve.v2) < 0.01) return;
  return new THREE.TubeGeometry(curve, 12, radius, 5);
}
/** A power line that hangs between two places. */
export function wire(group: Group, options: Wire) {
  const shape = wireShape(options);
  if (shape) group.add(new THREE.Mesh(shape, MATERIALS.path));
}

/** A flat surface between four corners, with thin lines on its edges. */
export function quad(group: Group, { corners, material }: { corners: [Vec3, Vec3, Vec3, Vec3]; material: THREE.Material }) {
  const [a, b, c, e] = corners;
  const q = new THREE.BufferGeometry();
  q.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...e], 3));
  q.computeVertexNormals();
  group.add(new THREE.Mesh(q, material));
  const l = new THREE.BufferGeometry();
  l.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, ...b, ...c, ...c, ...e, ...e, ...a], 3));
  group.add(new THREE.LineSegments(l, LINE.frame));
}

/** A person, to show how large the rest is. */
export function person(group: Group, { at: [x, y, z] = ORIGIN }: Place = {}) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.3, 10), MATERIALS.orange),
    h = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), MATERIALS.dark);
  o.position.set(x, y + 0.65, z);
  h.position.set(x, y + 1.55, z);
  group.add(o, h);
}
