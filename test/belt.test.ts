import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { Model } from "../src/model/index.js";
import { ribbon, type Vec3 } from "../src/model/shapes.js";

describe("belts", () => {
  it("keep their width at a sharp corner", () => {
    const group = new THREE.Group(),
      points: Vec3[] = [
        [0, 0, 0],
        [10, 0, 0],
        [10, 0, 10],
      ];
    ribbon(group, { points, material: new THREE.MeshBasicMaterial(), width: 2 });
    const at = (group.children[0] as THREE.Mesh).geometry.getAttribute("position");
    const corner = new Set<string>();
    for (let i = 0; i < at.count; i++) {
      const [x, z] = [at.getX(i), at.getZ(i)];
      if (Math.hypot(x - 10, z) < 3) corner.add(`${x.toFixed(2)} ${z.toFixed(2)}`);
    }
    expect([...corner].sort()).toEqual(["11.00 -1.00", "9.00 1.00"]);
  });

  it("have one part for the items of many belts, up to a limit", () => {
    const model = new Model(),
      group = new THREE.Group();
    model.flow(
      group,
      Array.from({ length: 10 }, (_, z) => [
        [0, 0, z],
        [30, 0, z],
      ]),
      50,
    );
    expect(model.items.length).toBe(1);
    expect(model.items[0].o.count).toBe(50);
  });
});
