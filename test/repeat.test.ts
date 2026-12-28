import * as THREE from "three";
import { expect, test } from "vitest";
import { repeat } from "../src/model/index.js";

test("a shape at many places is one part for each of its parts", () => {
  const shape = new THREE.Group(),
    box = new THREE.Mesh(new THREE.BoxGeometry()),
    edges = new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry)),
    group = new THREE.Group();
  box.position.set(1, 2, 3);
  shape.add(box, edges);
  repeat(
    group,
    shape,
    Array.from({ length: 200 }, (_, i) => [i * 8, 0, 0]),
  );
  expect(group.children.length).toBe(2);
  const [boxes, lines] = group.children as THREE.InstancedMesh[];
  expect([boxes.count, lines.count]).toEqual([200, 200]);
  const m = new THREE.Matrix4();
  boxes.getMatrixAt(199, m);
  expect(new THREE.Vector3().setFromMatrixPosition(m).toArray()).toEqual([199 * 8 + 1, 2, 3]);
  expect(boxes.geometry).toBe(box.geometry);
});
