// The machines that make items. Each kind has one shape, which scales with the size of the machine.
import * as THREE from "three";
import { MAT, machineMaterial, type MachineKind } from "./materials.js";
import { box, cylinder } from "./shapes.js";

/** A machine on the ground. x and z are its middle, w is its size along x, l along z, and h is its height. */
export interface Machine {
  k: MachineKind;
  x: number;
  z: number;
  w: number;
  l: number;
  h: number;
}

type Part = [shape: "b" | "c", x: number, z: number, w: number, l: number, bottom: number, top: number];
// [body height, parts]. A part is [box or cylinder, x, z, width, depth, bottom, top]. All values are shares of the machine size, and z is along its long side.
const SHAPE: Record<MachineKind, [number, Part[]]> = {
  c: [0.5, [["b", 0, 0, 0.62, 0.6, 0.5, 1]]],
  a: [
    0.45,
    [
      ["b", 0, -0.3, 0.66, 0.26, 0.45, 1],
      ["b", 0, 0.3, 0.66, 0.26, 0.45, 1],
      ["b", 0, 0, 0.3, 0.36, 0.66, 0.84],
    ],
  ],
  n: [0.35, [...[-1, 1].flatMap((a) => [-1, 1].map((b): Part => ["b", a * 0.33, b * 0.33, 0.24, 0.24, 0.35, 1])), ["b", 0, 0, 0.36, 0.36, 0.35, 0.75]]],
  e: [0.5, [["c", 0, 0, 0.7, 0.7, 0.5, 1]]],
  f: [
    0.5,
    [
      ["c", -0.24, 0, 0.4, 0.4, 0.5, 1],
      ["c", 0.24, 0, 0.4, 0.4, 0.5, 1],
    ],
  ],
  r: [
    0.3,
    [
      ["c", 0, -0.26, 0.62, 0.62, 0.3, 1],
      ["c", 0, 0.24, 0.56, 0.56, 0.3, 0.6],
    ],
  ],
  b: [0.25, [["c", 0, 0, 0.88, 0.88, 0.25, 1]]],
};

// The point on each machine that its plate points to: [place along the long side, height]. The default is the top center.
const TIP: Partial<Record<MachineKind, [number, number]>> = { r: [-0.26, 1], f: [0, 0.5], a: [0, 0.84], n: [0, 0.75] };

/** The place on a machine that its plate points to. y is the floor below it. */
export function machineTip(m: Machine, y: number): [number, number, number] {
  const [along, h] = TIP[m.k] || [0, 1],
    turn = m.w > m.l;
  return [m.x + (turn ? along * m.w : 0), y + h * m.h, m.z + (turn ? 0 : along * m.l)];
}

/** Draw a machine. y is the floor below it. */
export function machine(g: THREE.Object3D, m: Machine, y: number, q: THREE.Material = machineMaterial[m.k]) {
  const [b, parts] = SHAPE[m.k],
    turn = m.w > m.l && m.k !== "f",
    w = turn ? m.l : m.w,
    l = turn ? m.w : m.l,
    small = Math.min(w, l);
  box(g, m.w, 1, m.l, m.x, y + 0.5, m.z, MAT.dark);
  box(g, m.w, b * m.h - 1, m.l, m.x, y + (b * m.h + 1) / 2, m.z, q, 1);
  parts.forEach(([t, px, pz, pw, pl, lo, hi]) => {
    const x = m.x + (turn ? pz * l : px * w),
      z = m.z + (turn ? px * w : pz * l),
      h = (hi - lo) * m.h,
      cy = y + ((lo + hi) / 2) * m.h,
      top = y + hi * m.h;
    if (t === "c") {
      cylinder(g, (pw * small) / 2, h, x, cy, z, q);
      const o = new THREE.Mesh(new THREE.CylinderGeometry(pw * small * 0.36, pw * small * 0.36, 0.15, 24), MAT.dark);
      o.position.set(x, top, z);
      g.add(o);
    } else {
      const W = turn ? pl * l : pw * w,
        L = turn ? pw * w : pl * l;
      box(g, W, h, L, x, cy, z, q, 1);
      box(g, W * 0.7, 0.15, L * 0.7, x, top, z, MAT.dark);
    }
  });
}
