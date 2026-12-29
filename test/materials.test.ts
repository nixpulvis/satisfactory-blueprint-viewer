import { expect, test } from "vitest";
import { beltMaterial, pipeMaterial } from "../src/model/index.js";
import { BELTS, PIPES } from "../src/plan/index.js";

test("each mark of belt and pipe has a color of its own", () => {
  const colors = [...BELTS.map((_, i) => beltMaterial(i + 1)), ...PIPES.map((_, i) => pipeMaterial(i + 1))].map((m) => m.color.getHex());
  expect(new Set(colors).size).toBe(BELTS.length + PIPES.length);
});
