import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { expect, it } from "vitest";
import { END, FEED, STEPS, example } from "../demo/example.js";
import { drawBlueprint, readBlueprint } from "../src/blueprint/index.js";
import { MATERIALS, box, ribbon, type Model, type Vec3 } from "../src/model/index.js";
import { clashes, linesIn, numbersOf } from "../src/plan/index.js";

const [end, feed] = [END, FEED].map((name) => {
    const file = fs.readFileSync(path.join(import.meta.dirname, `../demo/public/blueprints/${name}.sbp`));
    return readBlueprint(name, new Uint8Array(file).buffer);
  }),
  steps = STEPS.map((_, i) => example(i, end, feed));

it.each([
  [0, { Desc_IronIngot: -60, Desc_IronPlateReinforced: 5 }],
  [1, { Desc_OreIron: -60, Desc_IronPlateReinforced: 5 }],
  [2, { Desc_IronPlateReinforced: 5 }],
])("has an example that works at step %i", (step, net) => {
  const { piece, notes } = numbersOf(steps[step]),
    model = {
      root: new THREE.Group(),
      belt: (group: THREE.Object3D, points: Vec3[]) => ribbon(group, { points, material: MATERIALS.path }),
      lift: (group: THREE.Object3D, { bottom, top }: { bottom: number; top: number }) =>
        box(group, { size: [2, top - bottom, 2], at: [0, (top + bottom) / 2, 0], material: MATERIALS.path }),
      flow: () => {},
    };
  expect(piece.net).toEqual(net);
  expect(notes).toEqual([]);
  expect(clashes(linesIn(steps[step].buildings))).toEqual([]);
  expect(drawBlueprint(model as unknown as Model, steps[step]).crossings()).toEqual([]);
});

it("keeps the buildings of the example from one step to the next, each with an id of its own", () => {
  const ids = steps.map(({ buildings }) => new Set(buildings.map((b) => b.id)));
  expect(ids.map((set) => set.size)).toEqual(steps.map(({ buildings }) => buildings.length));
  expect([ids[0].isSubsetOf(ids[1]), ids[1].isSubsetOf(ids[2])]).toEqual([true, true]);
});
