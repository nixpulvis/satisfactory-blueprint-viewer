// Pipes: their straight parts, and the places that need a junction.
import * as THREE from "three";
import { MATERIALS, pipeMaterial } from "./materials.js";
import { box, type Group, type Vec3 } from "./shapes.js";

const RADIUS = 0.65,
  UP = new THREE.Vector3(0, 1, 0),
  ALONG = new THREE.Vector3(1, 0, 0),
  // Two points that are closer than this are the same place.
  SAME = 0.05;

/** One straight part of a pipe. The points are in its middle. */
export function straightPipe(group: Group, from: Vec3, to: Vec3, { mark = 1, arrows = false }: { mark?: number; arrows?: boolean } = {}) {
  const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)],
    length = a.distanceTo(b);
  if (length < SAME) return;
  const way = b.clone().sub(a).divideScalar(length),
    o = new THREE.Mesh(new THREE.CylinderGeometry(RADIUS, RADIUS, length, 12), pipeMaterial(mark));
  o.position.copy(a).lerp(b, 0.5);
  o.quaternion.setFromUnitVectors(UP, way);
  group.add(o);
  // A pipe that goes up has no top to put an arrow on.
  if (!arrows || Math.abs(way.y) > 0.7) return;
  const n = Math.round(length / 6) || +(length >= 2);
  for (let k = 0; k < n; k++) {
    const arrow = new THREE.Group();
    arrow.position.copy(a).lerp(b, (k + 0.5) / n);
    arrow.quaternion.setFromUnitVectors(ALONG, way);
    for (const side of [-1, 1]) {
      const half = new THREE.Group();
      half.position.set(-0.2, RADIUS, side * 0.28);
      half.rotation.y = (side * Math.PI) / 4;
      box(half, { size: [0.95, 0.12, 0.22], at: [0, 0, 0], material: MATERIALS.dark });
      arrow.add(half);
    }
    group.add(arrow);
  }
}

/**
 * The places where pipes need a junction: each corner, and each place where the end or a corner of one pipe is on a different pipe.
 * Two pipes that go on from one to the other in a straight line need none. Pipes that only cross do not meet.
 */
export function junctionsOf(paths: Vec3[][]): Vec3[] {
  const V = (p: Vec3) => new THREE.Vector3(...p),
    parts = paths.flatMap((p) => p.slice(1).map((to, i) => new THREE.Line3(V(p[i]), V(to)))).filter((l) => l.distance() > SAME),
    found: Vec3[] = [];
  for (const p of paths.flat()) {
    const at = V(p);
    if (found.some((q) => at.distanceTo(V(q)) < SAME)) continue;
    // The directions in which a pipe leaves this place.
    const ways: THREE.Vector3[] = [];
    for (const l of parts) {
      if (l.closestPointToPoint(at, true, new THREE.Vector3()).distanceTo(at) > SAME) continue;
      for (const end of [l.start, l.end]) {
        const way = end.clone().sub(at);
        if (way.length() > SAME && !ways.some((w) => w.dot(way.normalize()) > 0.999)) ways.push(way.normalize());
      }
    }
    if (ways.length > 2 || (ways.length === 2 && ways[0].dot(ways[1]) > -0.999)) found.push(p);
  }
  return found;
}
