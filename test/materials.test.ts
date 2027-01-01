import { expect, test } from "vitest";
import { Belt, Pipe } from "../src/factory/index.js";

test("each mark of belt and pipe has a color of its own", () => {
  const colors = [...Belt.speeds.map((_, i) => Belt.materialFor(i + 1)), ...Pipe.speeds.map((_, i) => Pipe.materialFor(i + 1))].map((m) => m.color.getHex());
  expect(new Set(colors).size).toBe(Belt.speeds.length + Pipe.speeds.length);
});
