import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { type Blueprint, type BuildingData } from "../src/blueprint/index.js";
import { drawBlueprint } from "../src/blueprint/draw.js";
import { drawCopy } from "../src/blueprint/copy.js";
import { MATERIALS, Model, type Vec3 } from "../src/model/index.js";
import { pipeMaterial } from "../src/model/materials.js";
import { junctionsOf } from "../src/model/pipes.js";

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
    const [junction, ...others] = of(MATERIALS.steel as THREE.Material);
    expect(others).toEqual([]);
    const { min, max } = space(junction);
    expect(min.toArray()).toEqual([9, 0, -1]);
    expect(max.toArray()).toEqual([11, 2, 1]);
    expect(model.parts.map(([name]) => name)).toEqual(["pipe1"]);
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
    expect(draw(line).of(MATERIALS.dark as THREE.Material)).toEqual([]);
    expect(draw(line, true).of(MATERIALS.dark as THREE.Material).length).toBeGreaterThan(0);
  });
});

describe("the color of a pipe", () => {
  const building = (type: string, z: number): BuildingData => ({ id: type, type, position: [0, 1, z], rotation: [0, 0, 0, 1], scale: [1, 1, 1], path: [[0, 0, 0], [8, 0, 0]] }), // prettier-ignore
    file: Blueprint = { name: "x", description: "", designer: [4, 4, 4], cost: [], buildings: [building("Pipeline", 0), building("PipelineMK2_NoIndicator", 4)], gameBuild: 0 },
    /** The marks of the pipes that have a color in the model. */
    marks = (draw: (model: Model) => void) => {
      const model = new Model(undefined as never),
        used = new Set<unknown>();
      draw(model);
      model.root.traverse((o) => o instanceof THREE.Mesh && used.add(o.material));
      return [1, 2].filter((mark) => used.has(pipeMaterial(mark)));
    };
  it("comes from its mark in the file, or from what the page says", () => {
    expect(marks((m) => drawBlueprint(m, file))).toEqual([1, 2]);
    expect(marks((m) => drawCopy(m, m.root, file))).toEqual([1, 2]);
    expect(marks((m) => drawCopy(m, m.root, file, { style: () => ({ mark: 2 }) }))).toEqual([2]);
  });
  it("comes from the share of the flow where pipes part", () => {
    const parts = [1, 0.5].map((share, i) => ({ share, path: [[0, 1, 4 * i], [8, 1, 4 * i]] as Vec3[] })); // prettier-ignore
    expect(marks((m) => m.branches(m.root, { pipe: true, parts, joints: [], style: (share) => ({ mark: share > 0.5 ? 2 : 1 }) }))).toEqual([1, 2]);
  });
});

describe("lifts to the upper floor", () => {
  it("reach it from any height, also when the floors are apart", () => {
    const model = new Model(undefined as never);
    model.floorLift(model.root, { at: [0, 0], down: true, bottom: 6 });
    for (const gap of [0, 16]) {
      model.pose(0, gap);
      model.root.updateMatrixWorld(true);
      const { min, max } = space(model.root);
      expect([min.y, max.y]).toEqual([expect.closeTo(6.1), expect.closeTo(13.1 + gap)]);
    }
  });
});
