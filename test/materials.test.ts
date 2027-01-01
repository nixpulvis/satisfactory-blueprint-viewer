import { expect, test } from "vitest";
import { beltMaterial, pipeMaterial } from "../src/model/index.js";
import { Belt, Pipe } from "../src/factory/index.js";

test("each mark of belt and pipe has a color of its own", () => {
  const colors = [...Belt.speeds.map((_, i) => beltMaterial(i + 1)), ...Pipe.speeds.map((_, i) => pipeMaterial(i + 1))].map((m) => m.color.getHex());
  expect(new Set(colors).size).toBe(Belt.speeds.length + Pipe.speeds.length);
});
