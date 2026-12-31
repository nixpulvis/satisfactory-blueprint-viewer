import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { Model, beltLine } from "../src/model/index.js";
import { drawBlueprint } from "../src/blueprint/draw.js";
import type { BuildingData } from "../src/blueprint/read.js";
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

describe("lifts", () => {
  /** The heights of the first item of each part, now and a little later. */
  const heights = (model: Model) =>
    [0, 0.2].map((time) => {
      model.pose(time, 0);
      return model.items.map(({ o }) => {
        const m = new THREE.Matrix4();
        o.getMatrixAt(0, m);
        return new THREE.Vector3().setFromMatrixPosition(m).y;
      });
    });
  const empty = () => new Model(undefined as unknown as HTMLElement);

  it("move their items the way that the belt goes", () => {
    for (const [from, to] of [
      [1, 9],
      [9, 1],
    ]) {
      const model = empty();
      beltLine(
        model,
        model.root,
        [
          [0, from, 0],
          [0, to, 0],
        ],
        { moving: true },
      );
      const [[now], [later]] = heights(model);
      expect(Math.sign(later - now)).toBe(Math.sign(to - from));
      // An item never leaves the lift.
      for (let t = 0; t < 5; t += 0.1) {
        model.pose(t, 0);
        const box = new THREE.Box3().setFromObject(model.root);
        expect(box.min.y).toBeGreaterThan(-0.11);
        expect(box.max.y).toBeLessThan(10);
      }
    }
  });

  it("of a blueprint move their items from the start to the end, at the place of the lift", () => {
    for (const rise of [6, -6]) {
      const model = empty(),
        lift: BuildingData = { id: "l", type: "ConveyorLiftMk1", position: [20, 10, 5], rotation: [0, 0, 0, 1], scale: [1, 1, 1], top: [0, rise, 0] },
        { size } = drawBlueprint(model, { buildings: [lift] } as unknown as Parameters<typeof drawBlueprint>[1]),
        [[now], [later]] = heights(model);
      expect(Math.sign(later - now)).toBe(Math.sign(rise));
      expect(model.items[0].paths[0].map(([x, , z]) => [x, z])).toEqual([
        [20, 5],
        [20, 5],
      ]);
      // The size has only the lift, and not the middle of the blueprint.
      expect(size.min.x).toBeGreaterThan(17);
    }
  });
});
