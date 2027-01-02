import * as THREE from "three";
import type { Outlines } from "./outline.js";

// One renderer draws all the models, and each viewer has a normal canvas with a copy of its picture.
// A browser keeps only 16 renderers, and it empties the oldest one if a page makes more.
let shared: THREE.WebGLRenderer | null = null,
  width = 0,
  height = 0;

/** Make the renderer. It throws an error if the browser has no 3D graphics. */
export function startRenderer() {
  if (shared) return;
  shared = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  // The colors of the materials are the final ones (see materials.ts).
  shared.outputColorSpace = THREE.LinearSRGBColorSpace;
  shared.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  shared.setScissorTest(true);
}

/** Draw a scene with its outlines in the corner of the large canvas, and copy it to the canvas c. */
export function paint(scene: THREE.Scene, camera: THREE.Camera, c: HTMLCanvasElement, w: number, h: number, outlines: Outlines) {
  const R = shared!,
    k = R.getPixelRatio(),
    [W, H] = [w * k, h * k].map(Math.floor);
  if (w > width || h > height) R.setSize((width = Math.max(w, width)), (height = Math.max(h, height)), false);
  R.setViewport(0, 0, w, h);
  R.setScissor(0, 0, w, h);
  outlines.prepare(R, camera, w, h, k);
  R.render(scene, camera);
  outlines.finish(R, camera);
  if (c.width !== W || c.height !== H) [c.width, c.height] = [W, H];
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, W, H);
  // The zero of the renderer is at the bottom, and the zero of a canvas is at the top.
  g.drawImage(R.domElement, 0, R.domElement.height - H, W, H, 0, 0, W, H);
}
