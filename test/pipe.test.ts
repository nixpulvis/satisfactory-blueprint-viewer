import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { MAT, Model, junctionsOf, type Vec3 } from "../src/model/index.js";

const space = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o);
const draw = (points: Vec3[], arrows = false) => {
  const model = new Model(undefined as never),
    group = new THREE.Group();
  model.pipe(group, points, { arrows });
  const of = (m: THREE.Material) => {
    const found: THREE.Mesh[] = [];
    group.traverse((o) => o instanceof THREE.Mesh && o.material === m && found.push(o));
    return found;
  };
  return { model, group, of };
};

describe("pipes", () => {
  it("have a junction at a corner, and none on a straight line", () => {
    const { of, model } = draw([
      [0, 1, 0],
      [5, 1, 0],
      [10, 1, 0],
      [10, 1, 8],
    ]);
    const [junction, ...others] = of(MAT.steel as THREE.Material);
    expect(others).toEqual([]);
    const { min, max } = space(junction);
    expect(min.toArray()).toEqual([9, 0, -1]);
    expect(max.toArray()).toEqual([11, 2, 1]);
    expect(model.parts.map(([name]) => name)).toEqual(["pipe"]);
  });
  it("have a junction where one meets a different one, and none where one only goes on", () => {
    const main: Vec3[] = [
        [0, 1, 0],
        [20, 1, 0],
      ],
      branch: Vec3[] = [
        [8, 1, 0],
        [8, 1, 6],
      ],
      on: Vec3[] = [
        [20, 1, 0],
        [30, 1, 0],
      ],
      over: Vec3[] = [
        [4, 1, -5],
        [4, 1, 5],
      ],
      up: Vec3[] = [
        [30, 1, 0],
        [30, 9, 0],
      ];
    expect(junctionsOf([main, branch, on, over])).toEqual([[8, 1, 0]]);
    expect(junctionsOf([on, up])).toEqual([[30, 1, 0]]);
  });
  it("have arrows only if a page asks for them", () => {
    const line: Vec3[] = [
      [0, 1, 0],
      [12, 1, 0],
    ];
    expect(draw(line).of(MAT.dark as THREE.Material)).toEqual([]);
    expect(draw(line, true).of(MAT.dark as THREE.Material).length).toBeGreaterThan(0);
  });
});

describe("lifts to the upper deck", () => {
  it("reach it from any height, also when the decks are apart", () => {
    const model = new Model(undefined as never);
    model.deckLift(model.root, { at: [0, 0], down: true, bottom: 6 });
    for (const gap of [0, 16]) {
      model.pose(0, gap);
      model.root.updateMatrixWorld(true);
      const { min, max } = space(model.root);
      expect([min.y, max.y]).toEqual([expect.closeTo(6.1), expect.closeTo(13.1 + gap)]);
    }
  });
});
