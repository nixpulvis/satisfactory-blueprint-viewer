// The basic shapes. All sizes are in meters, y is up, and each function adds its shape to a group.
import * as THREE from "three";
import { LINE } from "./materials.js";

/** A place, a size or a direction, in meters. y is up. */
export type Vec3 = [x: number, y: number, z: number];
/** A place on the ground, in meters. */
export type Vec2 = [x: number, z: number];
/** The group that a drawing function adds its shapes to. */
export type Group = THREE.Object3D;
/** The place 0, 0, 0. */
export const ORIGIN: Vec3 = [0, 0, 0];

/** A place, and a turn around the vertical axis. */
export interface Turned {
  /** The origin, if there is none. */
  at?: Vec3;
  /** Quarter turns. */
  turns?: number;
}
/** What `box` takes. */
export interface Box {
  material: THREE.Material;
  size: [width: number, height: number, length: number];
  /** Its middle. */
  at: Vec3;
  /** Draw dark lines on its edges. */
  edges?: boolean;
}
/** What `cylinder` takes. */
export interface Cylinder {
  material: THREE.Material;
  radius: number;
  height: number;
  /** Its middle. */
  at: Vec3;
}
/** What `drum` takes: an upright cylinder from one height to another. */
export interface Drum {
  material: THREE.Material;
  radius: number;
  bottom: number;
  top: number;
  /** Its middle on the ground. */
  at: Vec2;
  /** The number of its flat sides. */
  sides?: number;
}
/** What `bar` takes: a straight piece from one place to another. */
export interface Bar {
  material: THREE.Material;
  from: Vec3;
  to: Vec3;
  width: number;
}
/** What `ramp` takes. */
export interface Ramp {
  material: THREE.Material;
  /** The corner at which it starts. */
  at: Vec3;
  length: number;
  height: number;
  width: number;
  /** It goes down along x, and not up. */
  down?: boolean;
}
/** What `ribbon` takes: a flat band along some points. */
export interface Ribbon {
  material: THREE.Material;
  /** The points on its top. */
  points: Vec3[];
  width?: number;
  thickness?: number;
}

function withEdges(group: Group, geometry: THREE.BufferGeometry, mesh: THREE.Mesh, threshold?: number) {
  const lines = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, threshold), LINE.edge);
  lines.position.copy(mesh.position);
  lines.rotation.copy(mesh.rotation);
  group.add(lines);
}

/** A box. */
export function box(group: Group, { size, at, material, edges = false }: Box) {
  const q = new THREE.BoxGeometry(...size),
    o = new THREE.Mesh(q, material);
  o.position.set(...at);
  group.add(o);
  if (edges) withEdges(group, q, o);
}

/** A cylinder that stands up. */
export function cylinder(group: Group, { radius, height, at, material }: Cylinder) {
  const q = new THREE.CylinderGeometry(radius, radius, height, 24),
    o = new THREE.Mesh(q, material);
  o.position.set(...at);
  group.add(o);
  withEdges(group, q, o, 30);
}

/** A cylinder with flat sides, from one height to another. */
export function drum(group: Group, { radius, bottom, top, at: [x, z], material, sides = 24 }: Drum) {
  const q = new THREE.CylinderGeometry(radius, radius, top - bottom, sides, 1, false, Math.PI / sides),
    o = new THREE.Mesh(q, material);
  o.position.set(x, (bottom + top) / 2, z);
  group.add(o);
  withEdges(group, q, o, 30);
}

/** A square bar between two points. */
export function bar(group: Group, { from, to, width, material }: Bar) {
  const A = new THREE.Vector3(...from),
    E = new THREE.Vector3(...to),
    q = new THREE.BoxGeometry(width, width, A.distanceTo(E)),
    h = new THREE.Group();
  h.add(new THREE.Mesh(q, material), new THREE.LineSegments(new THREE.EdgesGeometry(q), LINE.edge));
  h.position.copy(A).add(E).multiplyScalar(0.5);
  h.lookAt(E);
  group.add(h);
}

/** A prism that goes up along x. */
export function ramp(group: Group, { at, length, height, width, material, down = false }: Ramp) {
  const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(length, 0), new THREE.Vector2(down ? 0 : length, height)]),
    q = new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: false }),
    o = new THREE.Mesh(q, material);
  o.position.set(...at);
  group.add(o);
  withEdges(group, q, o);
}

/** Extend a flat shape in x and y along the z axis by a width. The middle of the width is at 0. */
export function extrude(
  group: Group,
  { corners, width, material, edges = false }: { corners: [x: number, y: number][]; width: number; material: THREE.Material; edges?: boolean },
) {
  const q = new THREE.ExtrudeGeometry(new THREE.Shape(corners.map(([x, y]) => new THREE.Vector2(x, y))), { depth: width, bevelEnabled: false }).translate(0, 0, -width / 2),
    o = new THREE.Mesh(q, material);
  group.add(o);
  if (edges) withEdges(group, q, o);
}

/** A box of thin lines around a space. `at` is its middle. */
export function frame(group: Group, { size, at }: Pick<Box, "size" | "at">) {
  const f = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(...size)), LINE.frame);
  f.position.set(...at);
  group.add(f);
  return f;
}

/** Create an empty group at a place, rotated in quarter turns. The shapes that you add move and turn with the group. */
export function groupAt(group: Group, { at = ORIGIN, turns = 0 }: Turned = {}) {
  const h = new THREE.Group();
  h.position.set(...at);
  h.rotation.y = (turns * Math.PI) / 2;
  group.add(h);
  return h;
}

/** A path of straight lines through the points. */
export function chain(points: Vec3[]) {
  const path = new THREE.CurvePath<THREE.Vector3>(),
    v = points.map((q) => new THREE.Vector3(...q));
  for (let i = 1; i < v.length; i++) if (v[i].distanceTo(v[i - 1]) > 0.01) path.add(new THREE.LineCurve3(v[i - 1], v[i]));
  return path;
}

/** Round the corners of a path on the ground, with a maximum radius of 2 m. */
export function smooth(p: Vec2[]): Vec2[] {
  const o: Vec2[] = [p[0]];
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1],
      b = p[i],
      c = p[i + 1];
    if (!c) {
      o.push(b);
      break;
    }
    const la = Math.hypot(b[0] - a[0], b[1] - a[1]),
      lc = Math.hypot(c[0] - b[0], c[1] - b[1]),
      r = Math.min(2, la * (i > 1 ? 0.5 : 1), lc * (i < p.length - 2 ? 0.5 : 1)),
      A = b.map((v, k) => v + ((a[k] - v) / la) * r),
      E = b.map((v, k) => v + ((c[k] - v) / lc) * r);
    for (let t = 0; t <= 8; t++) {
      const u = t / 8,
        w = 1 - u;
      o.push([0, 1].map((k) => w * w * A[k] + 2 * w * u * b[k] + u * u * E[k]) as Vec2);
    }
  }
  return o.filter((q, i) => !i || Math.hypot(q[0] - o[i - 1][0], q[1] - o[i - 1][1]) > 0.01);
}

/** The body of a belt: a flat bar along a path. */
export function ribbon(group: Group, { points, material, width = 1.9, thickness = 0.5 }: Ribbon) {
  const pos: number[] = [],
    ix: number[] = [];
  let ox = width / 2,
    oz = 0;
  /** The direction of a part on the ground. A part that goes straight up has none. */
  const along = (i: number): Vec2 | undefined => {
    const [a, b] = [points[i], points[i + 1]];
    if (!a || !b) return;
    const [dx, dz] = [b[0] - a[0], b[2] - a[2]],
      n = Math.hypot(dx, dz);
    return n > 1e-6 ? [dx / n, dz / n] : undefined;
  };
  points.forEach(([x, y, z], i) => {
    const a = along(i - 1) ?? along(i),
      b = along(i) ?? a;
    // A part that goes straight up keeps the direction from before.
    if (a && b) {
      const [dx, dz] = [a[0] + b[0], a[1] + b[1]],
        n = Math.hypot(dx, dz),
        // At a corner, the edge is longer than the belt is wide, so that both parts keep their width.
        k = n > 1e-6 ? width / 2 / n / Math.max(0.5, n / 2) : 0;
      if (k) [ox, oz] = [-dz * k, dx * k];
    }
    pos.push(x + ox, y, z + oz, x - ox, y, z - oz, x - ox, y - thickness, z - oz, x + ox, y - thickness, z + oz);
    if (!i) return;
    const s = 4 * (i - 1);
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      ix.push(s + k, s + j, s + 4 + k, s + j, s + 4 + j, s + 4 + k);
    }
  });
  const q = new THREE.BufferGeometry();
  q.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  q.setIndex(ix);
  const e = q.toNonIndexed();
  e.computeVertexNormals();
  group.add(new THREE.Mesh(e, material));
}
