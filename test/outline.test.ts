import * as THREE from "three";
import { expect, test } from "vitest";
import { Outlines } from "../src/model/outline.js";

const box = (x: number) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1));
  mesh.position.x = x;
  return mesh;
};

test("the parts of an outline stay where they are in the model, and share its shapes", () => {
  const outlines = new Outlines(),
    [a, b, c] = [box(0), box(4), box(20)],
    group = new THREE.Group().add(a, b);
  group.position.x = 10;
  outlines.show([
    { parts: [group], color: 0x0000ff },
    { parts: [c], color: 0xffffff },
  ]);
  const its = outlines.silhouettes.children as THREE.Mesh[];
  expect(its.map((o) => o.geometry)).toEqual([a, b, c].map((o) => o.geometry));
  expect(its.map((o) => new THREE.Vector3().setFromMatrixPosition(o.matrixWorld).x)).toEqual([10, 14, 20]);
  // The later one is on top.
  expect(its[2].renderOrder).toBeGreaterThan(its[0].renderOrder);
  expect((its[2].material as THREE.Material).opacity).toBeGreaterThan((its[0].material as THREE.Material).opacity);
});

test("the items that move on a belt have no outline, and a hidden part has none", () => {
  const outlines = new Outlines(),
    items = new THREE.InstancedMesh(new THREE.BoxGeometry(9, 9, 9), undefined, 3),
    hidden = box(50);
  hidden.visible = false;
  outlines.show([{ parts: [new THREE.Group().add(box(0), items, hidden)], color: 0xffffff }]);
  expect(outlines.silhouettes.children.length).toBe(1);
  hidden.visible = true;
  outlines.update();
  expect(outlines.silhouettes.children.length).toBe(2);
});

test("a part that is only lines gets thicker lines", () => {
  const outlines = new Outlines(),
    line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([0, 1, 2].map((x) => new THREE.Vector3(x, 0, 0))));
  outlines.show([{ parts: [line], color: 0xffffff }]);
  expect(outlines.silhouettes.children.length).toBe(0);
  expect(outlines.root.children.length).toBe(4);
  for (const o of outlines.root.children) expect(o).toBeInstanceOf(THREE.LineLoop);
  outlines.show([]);
  expect(outlines.root.children.length).toBe(0);
});
