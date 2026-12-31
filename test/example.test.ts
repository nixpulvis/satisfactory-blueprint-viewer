import * as THREE from "three";
import { expect, it } from "vitest";
import { STEPS, example } from "../demo/example.js";
import { drawBlueprint } from "../src/blueprint/index.js";
import { MAT, ribbon, type Model, type Vec3 } from "../src/model/index.js";
import { clashes, linesIn, numbersOf } from "../src/plan/index.js";

it.each([
  [0, { Desc_OreCopper: -30, Desc_CopperIngot: 30 }, { Desc_CopperIngot: -30, Desc_Wire: 60 }],
  [1, { Desc_OreCopper: -30, Desc_Wire: 60 }],
  [2, { Desc_OreCopper: -30, Desc_Cable: 30 }],
])("has an example whose parts work together at step %i", (step, ...nets) => {
  const { whole, parts } = example(step);
  expect(parts.map((p) => numbersOf(p).piece.net)).toEqual(nets);
  expect(parts.flatMap((p) => numbersOf(p).notes)).toEqual([]);
  expect(clashes(linesIn(whole.buildings))).toEqual([]);
  const model = { root: new THREE.Group(), belt: (group: THREE.Object3D, points: Vec3[]) => ribbon(group, { points, material: MAT.path }), flow: () => {} };
  expect(drawBlueprint(model as unknown as Model, whole).crossings()).toEqual([]);
});

it("keeps the buildings of the example from one step to the next", () => {
  const ids = STEPS.map((_, i) => new Set(example(i).whole.buildings.map((b) => b.id)));
  expect([ids[0].isSubsetOf(ids[1]), ids[1].isSubsetOf(ids[2])]).toEqual([true, true]);
});
