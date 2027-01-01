// The math of places and paths.
import type { Vec3 } from "./shapes.js";

export const minus = (a: Vec3, b: Vec3) => a.map((v, i) => v - b[i]) as Vec3;
export const length = (v: Vec3) => Math.hypot(...v);
export const distance = (a: Vec3, b: Vec3) => length(minus(a, b));
/** How long a line through some points is. */
export const pathLength = (path: readonly Vec3[]) => path.slice(1).reduce((sum, p, i) => sum + distance(p, path[i]), 0);
