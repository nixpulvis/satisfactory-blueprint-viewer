import * as THREE from "three";

// The colors are the final colors on the screen, thus three.js must not convert them. The renderer does the same (see renderer.ts).
THREE.ColorManagement.enabled = false;

// Without forceSinglePass, three.js draws the two sides of a transparent surface one after the other, and glass becomes darker.
const flat = (color: number, opacity = 1) =>
  new THREE.MeshLambertMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity === 1, side: THREE.DoubleSide, forceSinglePass: true });
const glow = (color: number) => new THREE.MeshBasicMaterial({ color });

/** The kinds of machines that have a shape and a color of their own. */
export type MachineKind = "e" | "f" | "c" | "a" | "n" | "r" | "b";

/** The color of each machine: e = smelter, f = foundry, c = constructor, a = assembler, n = manufacturer, r = refinery, b = blender. */
export const MACHINE_COLORS: Record<MachineKind, number> = {
  e: 0xc04a30,
  f: 0x8e4560,
  c: 0xfa9549,
  a: 0x2fb3a8,
  n: 0x6c78e0,
  r: 0xeeeef1,
  b: 0xa8c256,
};
export const machineMaterial = Object.fromEntries(Object.entries(MACHINE_COLORS).map(([k, c]) => [k, flat(c)])) as Record<MachineKind, THREE.MeshLambertMaterial>;

/** The materials of all other parts. */
export const MAT = {
  /** Splitters and mergers. */
  splitter: flat(0xffd45e),
  /** Power poles and wall outlets. */
  power: flat(0x6fcf7f),
  dark: flat(0x2b2c31),
  pipe: flat(0xd9a066),
  /** The floor of a blueprint, and its upper floor, which you can see through. */
  slab: flat(0x55565d),
  slabUpper: flat(0xc3c4c9, 0.35),
  /** The items on a belt. */
  item: flat(0x26272c),
  conc: flat(0x74757f),
  path: flat(0xa9abb5),
  slate: flat(0x5f668c),
  // The FICSIT Foundation swatch, which a Painted Beam has when it is built.
  iron: flat(0x6b6b6e),
  post: flat(0x8f97c4),
  or: flat(0xfa9549),
  soil: flat(0x57503f),
  roof: flat(0x565d85),
  light: glow(0xffe9c4),
  alien: glow(0xb07cff),
  glass: flat(0xcfe8f5, 0.2),
  /** A wall or a roof that must not hide what is behind it. */
  wall: flat(0xb9c4d6, 0.13),
  glassf: flat(0x9fc4d8, 0.5),
  tube: flat(0xdfeaf2, 0.3),
  gen: flat(0x4f9e63),
  ext: flat(0x6f8fb8),
  water: flat(0x3f7fb5, 0.45),
  plat: flat(0x7d84ad),
  steel: flat(0xc9ccd8),
};
export type MaterialName = keyof typeof MAT;

const BELTS = [0xb9bbc4, 0x4f9dff, 0xb866f5, 0xff6f61].map((c) => flat(c));
/** The color of a belt: Mk.1 to Mk.3 have their own, and all faster ones share the last. */
export const beltMaterial = (mark: number) => BELTS[Math.min(Math.max(mark, 1), 4) - 1];

/** The dark lines on the edges of the parts, and the thin light lines of a box around a blueprint. */
export const LINE = {
  edge: new THREE.LineBasicMaterial({ color: 0x1b1c20, transparent: true, opacity: 0.5 }),
  frame: new THREE.LineBasicMaterial({ color: 0xf0f1f5, transparent: true, opacity: 0.85 }),
};

const signs: Record<string, THREE.Material> = {};
/** A material with a text on it, for a sign. */
export function signMaterial(text: string): THREE.Material {
  if (signs[text]) return signs[text];
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const x = canvas.getContext("2d")!;
  x.fillStyle = "#1b1c20";
  x.fillRect(0, 0, 512, 160);
  x.fillStyle = "#fa9549";
  x.fillRect(0, 146, 512, 14);
  let size = 104;
  do x.font = `700 ${size}px "Barlow Semi Condensed","Arial Narrow",Arial,sans-serif`;
  while (x.measureText(text).width > 460 && (size -= 4));
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(text, 256, 78);
  return (signs[text] = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas) }));
}
