import { expect, test } from "vitest";
import { beltMaterial } from "../src/model/index.js";
import { BELTS } from "../src/plan/index.js";

test("each mark of belt has a color of its own", () => {
  const colors = BELTS.map((_, i) => beltMaterial(i + 1).color.getHex());
  expect(new Set(colors).size).toBe(BELTS.length);
});
