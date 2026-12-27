// The basic shapes. All sizes are in meters, y is up, and each function adds its shape to a group.
import * as THREE from "three";
import { LINE } from "./materials.js";

export type Vec3 = [x: number, y: number, z: number];
export type Vec2 = [x: number, z: number];
type Group = THREE.Object3D;
type Material = THREE.Material;

function withEdges(g: Group, geometry: THREE.BufferGeometry, mesh: THREE.Mesh, threshold?: number) {
  const lines = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, threshold), LINE.edge);
  lines.position.copy(mesh.position);
  lines.rotation.copy(mesh.rotation);
  g.add(lines);
}

/** A box. x, y and z are its middle. */
export function box(g: Group, w: number, h: number, l: number, x: number, y: number, z: number, m: Material, edges: boolean | number = false) {
  const q = new THREE.BoxGeometry(w, h, l),
    o = new THREE.Mesh(q, m);
  o.position.set(x, y, z);
  g.add(o);
  if (edges) withEdges(g, q, o);
}

/** A cylinder that stands up. x, y and z are its middle. */
export function cylinder(g: Group, radius: number, h: number, x: number, y: number, z: number, m: Material) {
  const q = new THREE.CylinderGeometry(radius, radius, h, 24),
    o = new THREE.Mesh(q, m);
  o.position.set(x, y, z);
  g.add(o);
  withEdges(g, q, o, 30);
}

/** A cylinder with n flat sides, from height a to height b. */
export function drum(g: Group, r: number, a: number, b: number, x: number, z: number, m: Material, n = 24) {
  const q = new THREE.CylinderGeometry(r, r, b - a, n, 1, false, Math.PI / n),
    o = new THREE.Mesh(q, m);
  o.position.set(x, (a + b) / 2, z);
  g.add(o);
  withEdges(g, q, o, 30);
}

/** A square beam from a to b, w wide. */
export function beam(g: Group, a: Vec3, b: Vec3, w: number, m: Material) {
  const A = new THREE.Vector3(...a),
    E = new THREE.Vector3(...b),
    q = new THREE.BoxGeometry(w, w, A.distanceTo(E)),
    h = new THREE.Group();
  h.add(new THREE.Mesh(q, m), new THREE.LineSegments(new THREE.EdgesGeometry(q), LINE.edge));
  h.position.copy(A).add(E).multiplyScalar(0.5);
  h.lookAt(E);
  g.add(h);
}

/** A prism that goes up along x: length l, height h and width w. If down is true, it goes down. */
export function ramp(g: Group, x: number, y: number, z: number, l: number, h: number, w: number, m: Material, down = false) {
  const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(l, 0), new THREE.Vector2(down ? 0 : l, h)]),
    q = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }),
    o = new THREE.Mesh(q, m);
  o.position.set(x, y, z);
  g.add(o);
  withEdges(g, q, o);
}

/** A thin box of lines around a space. x, y and z are its middle. */
export function frame(g: Group, w: number, h: number, l: number, x: number, y: number, z: number) {
  const f = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, l)), LINE.frame);
  f.position.set(x, y, z);
  g.add(f);
  return f;
}

/** A group at a place, turned in quarter turns. */
export function turned(g: Group, x: number, y: number, z: number, turns = 0) {
  const h = new THREE.Group();
  h.position.set(x, y, z);
  h.rotation.y = (turns * Math.PI) / 2;
  g.add(h);
  return h;
}

/** A path of straight lines through the points. */
export function chain(points: Vec3[]) {
  const path = new THREE.CurvePath<THREE.Vector3>(),
    v = points.map((q) => new THREE.Vector3(...q));
  for (let i = 1; i < v.length; i++) if (v[i].distanceTo(v[i - 1]) > 0.01) path.add(new THREE.LineCurve3(v[i - 1], v[i]));
  return path;
}

/** Make the corners of a path on the ground round, with a radius of 2 m at most. */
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

/** The body of a belt: a flat bar along a path. The points are on its top. Returns nothing if the path has no length. */
export function ribbon(g: Group, path: Vec3[], m: Material, width = 1.9, thick = 0.5) {
  const pos: number[] = [],
    ix: number[] = [];
  let ox = width / 2,
    oz = 0;
  path.forEach(([x, y, z], i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)],
      dx = b[0] - a[0],
      dz = b[2] - a[2],
      n = Math.hypot(dx, dz);
    // A part that goes straight up keeps the direction from before.
    if (n > 1e-6) [ox, oz] = [((-dz / n) * width) / 2, ((dx / n) * width) / 2];
    pos.push(x + ox, y, z + oz, x - ox, y, z - oz, x - ox, y - thick, z - oz, x + ox, y - thick, z + oz);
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
  g.add(new THREE.Mesh(e, m));
}
