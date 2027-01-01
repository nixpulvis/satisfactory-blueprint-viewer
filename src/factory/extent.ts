// How much room a building takes. A machine, a box and a floor have their sizes in the catalog. All others are as large as their models.
import * as THREE from "three";
import { Model, type Vec3 } from "../model/index.js";
import { placed, type BuildingData } from "./building-data.js";
import { kindOf } from "./catalog.js";
import { drawBuilding } from "./draw.js";

export interface Extent {
  min: Vec3;
  max: Vec3;
}
/** The models without a path are the same for all buildings with this type and this length. */
const known = new Map<string, Extent>();

/** The corners of the space that its model takes, as the building sees it. */
export function modelExtent({ type, path, top, length, line }: BuildingData): Extent {
  const key = path || top || line ? undefined : `${type} ${length}`,
    old = key && known.get(key);
  if (old) return old;
  const model = new Model(undefined as never),
    { min, max } = new THREE.Box3().setFromObject(
      drawBuilding(model, model.root, { id: "", type, path, top, length, line, position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] }),
    ),
    extent: Extent = { min: min.toArray(), max: max.toArray() };
  if (key) known.set(key, extent);
  return extent;
}

/**
 * The lowest and the highest point of a building in its factory. For a belt, a lift or a pipe, these are the points of its path, and a power line has only its place.
 * What hangs on a wall or goes through a hole can reach below the place where it stands. That does not count, because it needs no room below the factory.
 */
export function heightsOf(b: BuildingData): [low: number, high: number] {
  const { shape: s } = kindOf(b.type),
    line = b.path ?? (b.top && [[0, 0, 0] as Vec3, b.top]);
  let points = line;
  if (!points) {
    if (s.is === "wire") return [b.position[1], b.position[1]];
    const middle = s.is === "floor" || ("mid" in s && s.mid),
      { min, max }: Extent =
        s.is === "machine" || s.is === "box" || s.is === "floor"
          ? { min: [-s.w / 2, middle ? -s.h / 2 : 0, -s.l / 2], max: [s.w / 2, middle ? s.h / 2 : s.h, s.l / 2] }
          : modelExtent(b);
    points = [min[0], max[0]].flatMap((x) => [min[1], max[1]].flatMap((y) => [min[2], max[2]].map((z): Vec3 => [x, y, z])));
  }
  const all = points.map((p) => placed(b, p)[1]);
  return [line || s.is === "floor" ? Math.min(...all) : Math.max(b.position[1], Math.min(...all)), Math.max(...all)];
}
