import * as THREE from "three";

// The colors are the final colors on the screen, thus three.js must not convert them. The renderer does the same (see renderer.ts).
THREE.ColorManagement.enabled = false;

// Without forceSinglePass, three.js draws the two sides of a transparent surface one after the other, and glass becomes darker.
const flat = (color: number, opacity = 1) =>
  new THREE.MeshLambertMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity === 1, side: THREE.DoubleSide, forceSinglePass: true });
const glow = (color: number) => new THREE.MeshBasicMaterial({ color });

/** The kinds of machines that have a shape and a color of their own. */
export type MachineKind = "smelter" | "foundry" | "constructor" | "assembler" | "manufacturer" | "refinery" | "blender";

const MACHINE_COLORS: Record<MachineKind, number> = {
  smelter: 0xc04a30,
  foundry: 0x8e4560,
  constructor: 0xfa9549,
  assembler: 0x2fb3a8,
  manufacturer: 0x6c78e0,
  refinery: 0xeeeef1,
  blender: 0xa8c256,
};
/** The material of each kind of machine, in its color. */
export const machineMaterial = Object.fromEntries(Object.entries(MACHINE_COLORS).map(([k, c]) => [k, flat(c)])) as Record<MachineKind, THREE.MeshLambertMaterial>;

/** Convert a color to CSS text, such as `#c04a30`. */
export const cssColor = (color: number) => "#" + color.toString(16).padStart(6, "0");

/** The materials of all other parts. */
export const MATERIALS = {
  /** The Primary Color and the Secondary Color of the FICSIT Factory swatch, which most buildings have before a player paints them. */
  primary: flat(0xfa9549),
  secondary: flat(0x5f668c),
  /** Splitters and mergers. */
  splitter: flat(0x464852),
  /** The sign of an output that takes only what the others leave over. */
  overflow: flat(0x5cb8ff),
  /** Power poles and wall outlets. */
  power: flat(0x6fcf7f),
  dark: flat(0x2b2c31),
  /** The floor of a factory, and its upper floor, which you can see through. */
  slab: flat(0x55565d),
  slabUpper: flat(0xc3c4c9, 0.35),
  /** The items on a belt. */
  item: flat(0x26272c),
  concrete: flat(0x74757f),
  path: flat(0xa9abb5),
  // The FICSIT Foundation swatch, which a Painted Beam has when it is built.
  iron: flat(0x6b6b6e),
  post: flat(0x8f97c4),
  soil: flat(0x57503f),
  roof: flat(0x565d85),
  light: glow(0xffe9c4),
  alien: glow(0xb07cff),
  glass: flat(0xcfe8f5, 0.2),
  /** A wall or a roof that must not hide what is behind it. */
  wall: flat(0xb9c4d6, 0.13),
  glassFloor: flat(0x9fc4d8, 0.5),
  tube: flat(0xdfeaf2, 0.3),
  generator: flat(0x4f9e63),
  extractor: flat(0x6f8fb8),
  water: flat(0x3f7fb5, 0.45),
  platform: flat(0x7d84ad),
  steel: flat(0xc9ccd8),
};
/** The name of a material in `MATERIALS`. */
export type MaterialName = keyof typeof MATERIALS;

const BELTS = [0xb9bbc4, 0x4f9dff, 0xb866f5, 0xff6f61, 0x4cff3a, 0x3fe6f5].map((c) => flat(c));
/** The color of a belt or a lift: each mark has its own. Mk.6 is cyan in the game too. */
export const beltMaterial = (mark: number) => BELTS[Math.min(Math.max(mark, 1), BELTS.length) - 1];

const PIPES = [0xd9a066, 0xffe04d].map((c) => flat(c));
/** The color of a pipe: each mark has its own, and no belt has one of these. */
export const pipeMaterial = (mark: number) => PIPES[Math.min(Math.max(mark, 1), PIPES.length) - 1];

/** The dark lines on the edges of the parts, and the thin light lines of a box around a factory. */
export const LINE = {
  edge: new THREE.LineBasicMaterial({ color: 0x1b1c20, transparent: true, opacity: 0.5 }),
  frame: new THREE.LineBasicMaterial({ color: 0xf0f1f5, transparent: true, opacity: 0.85 }),
};

const mods: Record<string, THREE.Material> = {};
/** Choose a color for the buildings of a mod from its name. The color is between teal and pink, because the usual buildings are orange, yellow, green or gray. */
export function modColor(mod: string): number {
  let n = 0;
  for (const c of mod) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return new THREE.Color().setHSL((165 + (n % 170)) / 360, 0.8, 0.62).getHex();
}
/** The material of the buildings of a mod, in the color of `modColor`. */
export const modMaterial = (mod: string) => (mods[mod] ??= flat(modColor(mod)));

/** The materials that highlight a building when a person points at it or selects it. */
export const MARK = {
  hover: new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  }),
  chosen: new THREE.MeshBasicMaterial({
    color: 0xffb020,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }),
  /** The edges of the chosen building. They show through what is in front of it. */
  edge: new THREE.LineBasicMaterial({ color: 0xffd27a, depthTest: false, transparent: true }),
};

const signs: Record<string, THREE.Material> = {};
/** Create a material that shows a text, for a sign. `aspect` is the width of the sign divided by its height. */
export function signMaterial(text: string, aspect = 3.2): THREE.Material {
  const name = `${text} ${aspect}`;
  if (signs[name]) return signs[name];
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = Math.round(512 / aspect);
  const { width, height } = canvas,
    line = Math.round(height * 0.09),
    x = canvas.getContext("2d")!;
  x.fillStyle = "#1b1c20";
  x.fillRect(0, 0, width, height);
  x.fillStyle = "#fa9549";
  x.fillRect(0, height - line, width, line);
  let size = Math.round(height * 0.65);
  do x.font = `700 ${size}px "Barlow Semi Condensed","Arial Narrow",Arial,sans-serif`;
  while (x.measureText(text).width > width * 0.9 && (size -= 2));
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(text, width / 2, (height - line) * 0.53);
  return (signs[name] = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas) }));
}
