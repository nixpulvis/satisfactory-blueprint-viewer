// The machines that make items. Each kind has one shape, which scales with the size of the machine.
import * as THREE from "three";
import { MATERIALS, machineMaterial, type MachineKind } from "./materials.js";
import { box, cylinder, type Group, type Vec3 } from "./shapes.js";

/** A machine, and the space that it takes. */
export interface Machine {
  kind: MachineKind;
  /** The middle of its bottom. */
  at: Vec3;
  /** Its size along x. */
  width: number;
  /** Its size along z. */
  length: number;
  height: number;
}

type Part = [shape: "box" | "cylinder", x: number, z: number, w: number, l: number, bottom: number, top: number];
// [body height, parts]. A part is [box or cylinder, x, z, width, depth, bottom, top]. All values are shares of the machine size, and z is along its long side.
const SHAPE: Record<MachineKind, [number, Part[]]> = {
  constructor: [0.5, [["box", 0, 0, 0.62, 0.6, 0.5, 1]]],
  assembler: [
    0.45,
    [
      ["box", 0, -0.3, 0.66, 0.26, 0.45, 1],
      ["box", 0, 0.3, 0.66, 0.26, 0.45, 1],
      ["box", 0, 0, 0.3, 0.36, 0.66, 0.84],
    ],
  ],
  manufacturer: [0.35, [...[-1, 1].flatMap((a) => [-1, 1].map((b): Part => ["box", a * 0.33, b * 0.33, 0.24, 0.24, 0.35, 1])), ["box", 0, 0, 0.36, 0.36, 0.35, 0.75]]],
  smelter: [0.5, [["cylinder", 0, 0, 0.7, 0.7, 0.5, 1]]],
  foundry: [
    0.5,
    [
      ["cylinder", -0.24, 0, 0.4, 0.4, 0.5, 1],
      ["cylinder", 0.24, 0, 0.4, 0.4, 0.5, 1],
    ],
  ],
  refinery: [
    0.3,
    [
      ["cylinder", 0, -0.26, 0.62, 0.62, 0.3, 1],
      ["cylinder", 0, 0.24, 0.56, 0.56, 0.3, 0.6],
    ],
  ],
  blender: [0.25, [["cylinder", 0, 0, 0.88, 0.88, 0.25, 1]]],
};

// The point on each machine that its plate points to: [place along the long side, height].
const TIP: Record<MachineKind, [number, number]> = {
  smelter: [0, 1],
  foundry: [0, 0.5],
  constructor: [0, 1],
  assembler: [0, 0.84],
  manufacturer: [0, 0.75],
  refinery: [-0.26, 1],
  blender: [0, 1],
};

/** The place on a machine that its plate points to. */
export function machineTip({ kind, at: [x, y, z], width, length, height }: Machine): Vec3 {
  const [along, up] = TIP[kind],
    turn = width > length;
  return [x + (turn ? along * width : 0), y + up * height, z + (turn ? 0 : along * length)];
}

/** Draw a machine. */
export function machine(group: Group, { kind, at: [x, y, z], width, length, height }: Machine) {
  const [b, parts] = SHAPE[kind],
    q = machineMaterial[kind],
    turn = width > length && kind !== "foundry",
    w = turn ? length : width,
    l = turn ? width : length,
    small = Math.min(w, l);
  box(group, { size: [width, 1, length], at: [x, y + 0.5, z], material: MATERIALS.dark });
  box(group, { size: [width, b * height - 1, length], at: [x, y + (b * height + 1) / 2, z], material: q, edges: true });
  parts.forEach(([t, px, pz, pw, pl, lo, hi]) => {
    const X = x + (turn ? pz * l : px * w),
      Z = z + (turn ? px * w : pz * l),
      h = (hi - lo) * height,
      cy = y + ((lo + hi) / 2) * height,
      top = y + hi * height;
    if (t === "cylinder") {
      cylinder(group, { radius: (pw * small) / 2, height: h, at: [X, cy, Z], material: q });
      const o = new THREE.Mesh(new THREE.CylinderGeometry(pw * small * 0.36, pw * small * 0.36, 0.15, 24), MATERIALS.dark);
      o.position.set(X, top, Z);
      group.add(o);
    } else {
      const W = turn ? pl * l : pw * w,
        L = turn ? pw * w : pl * l;
      box(group, { size: [W, h, L], at: [X, cy, Z], material: q, edges: true });
      box(group, { size: [W * 0.7, 0.15, L * 0.7], at: [X, top, Z], material: MATERIALS.dark });
    }
  });
}
