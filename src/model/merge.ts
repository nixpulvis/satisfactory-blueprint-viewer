import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { itemShape } from "./model.js";

/**
 * Join all parts of a group that share a material into one part. This lets a model with hundreds of buildings draw fast.
 * Use this function only for a group in which nothing moves.
 */
export function merge(group: THREE.Object3D) {
  group.updateMatrixWorld(true);
  const back = group.matrixWorld.clone().invert(),
    sets = new Map<string, { material: THREE.Material; lines: boolean; list: THREE.BufferGeometry[] }>();
  group.traverse((o) => {
    const { geometry, material } = o as THREE.Mesh,
      lines = o instanceof THREE.LineSegments;
    if (!geometry || Array.isArray(material) || !(lines || o instanceof THREE.Mesh)) return;
    let q = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    // Only a sign needs the place of its picture.
    for (const name of Object.keys(q.attributes)) if (name !== "position" && (lines || (name !== "normal" && name !== "uv"))) q.deleteAttribute(name);
    const uv = !lines && (material as THREE.MeshBasicMaterial).map;
    if (!uv) q.deleteAttribute("uv");
    if (!lines && !q.getAttribute("normal")) q.computeVertexNormals();
    q = q.applyMatrix4(new THREE.Matrix4().multiplyMatrices(back, o.matrixWorld));
    const key = material.uuid + lines,
      set = sets.get(key) || { material, lines, list: [] };
    set.list.push(q);
    sets.set(key, set);
    if (geometry !== itemShape) geometry.dispose();
  });
  group.clear();
  for (const { material, lines, list } of sets.values()) {
    const q = mergeGeometries(list);
    list.forEach((g) => g.dispose());
    if (q) group.add(lines ? new THREE.LineSegments(q, material) : new THREE.Mesh(q, material));
  }
}
