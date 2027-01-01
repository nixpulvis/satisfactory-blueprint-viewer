import * as THREE from "three";
import { expect, test } from "vitest";
import type { Label } from "../src/model/model.js";
import { place, takeOver, type LineLayer } from "../src/model/plates.js";

const label = (text: string, p: Label["p"]) =>
  ({
    ...{ e: { style: {} }, text, p, floor: 0, lane: false, out: false, tall: false, stamp: { size: 10, n: 1 } },
    ...{ v: new THREE.Vector3(), w: 120, h: 22, x: 0, y: 0, tx: 0, ty: 0, Y: 0, off: 0, on: false, lead: false },
  }) as unknown as Label;
/** Many plates in a small space, and what each shows from an angle. */
function crowd() {
  const labels = Array.from({ length: 24 }, (_, i) => label(`Plate ${i % 16}`, [(i % 6) * 5, 2, Math.floor(i / 6) * 6])),
    camera = new THREE.PerspectiveCamera(35, 700 / 440, 1, 1600);
  let order: Label[] = [];
  return {
    labels,
    from(angle: number) {
      camera.position.set(12 + 60 * Math.sin(angle), 30, 9 + 60 * Math.cos(angle));
      camera.lookAt(12, 0, 9);
      camera.updateMatrixWorld();
      ({ order } = place({ labels, lines: {} as LineLayer, camera, W: 700, H: 440, gap: 0, order, still: true, hidden: () => false }));
      return labels.map((l) => (l.on ? [l.tx - l.x, l.ty - l.y] : undefined));
    },
  };
}

test("the plates do not jump when the model turns a little to and fro", () => {
  // At some angles, two spots are nearly as good as each other.
  for (let angle = 0; angle < 6.2; angle += 0.1) {
    const { from } = crowd();
    from(angle);
    let last = from(angle + 0.004),
      changes = 0;
    for (let i = 0; i < 10; i++) {
      const next = from(angle + (i % 2 ? 0.004 : 0));
      if (next.some((p, k) => !p !== !last[k] || (p && Math.hypot(p[0] - last[k]![0], p[1] - last[k]![1]) > 14))) changes++;
      last = next;
    }
    expect(changes, `at ${angle.toFixed(1)}`).toBeLessThanOrEqual(1);
  }
});

test("the plates of a model that is drawn again go on from their places", () => {
  const { labels, from } = crowd();
  from(1);
  const next = [...labels.map((l) => label(l.text, l.p)), label("New", [0, 0, 0])],
    order = takeOver(labels, next, [labels[3], labels[1]]);
  expect(next.slice(0, -1).map((l) => [l.X, l.Y, l.spot])).toEqual(labels.map((l) => [l.X, l.Y, l.spot]));
  expect(next.at(-1)!.X).toBeUndefined();
  expect(order).toEqual([next[3], next[1]]);
});
