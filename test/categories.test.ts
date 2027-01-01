import { describe, expect, it } from "vitest";
import { Save, SaveError } from "../src/blueprint/index.js";
import { makeSave, type Groups } from "./make-save.js";

const GROUPS: Groups = [
  ["Undefined", -1, 0, [["Undefined", 0, ["Loose One"]]]],
  ["Transport", 356, 2, [["Trains", 0, ["Station", "Straight Track"]]]],
  [
    "Factory",
    349,
    1,
    [
      ["Zweite Säule ★", 1, ["Größe"]],
      ["Smelters", 0, ["Iron Ingot Smelter x4", "Copper Ingot Smelter x4"]],
    ],
  ],
];
const saved = new Date("2026-12-27T12:00:00Z");

describe.each(["1.1", "1.2"] as const)("a save of game version %s", (version) => {
  it("has the session and the time", () => {
    expect(Save.read(makeSave("My Factory", saved, GROUPS, version))).toMatchObject({ session: "My Factory", saved: saved.getTime() });
  });
  // The size of the parts moves the place where the name of the list is cut.
  it.each([37, 200, 5000])("has the groups in the order of the menu, with parts of %i bytes", (size) => {
    expect(Save.read(makeSave("My Factory", saved, GROUPS, version, size)).categories).toEqual([
      {
        name: "Factory",
        none: false,
        subcategories: [
          { name: "Smelters", blueprints: ["Iron Ingot Smelter x4", "Copper Ingot Smelter x4"] },
          { name: "Zweite Säule ★", blueprints: ["Größe"] },
        ],
      },
      { name: "Transport", none: false, subcategories: [{ name: "Trains", blueprints: ["Station", "Straight Track"] }] },
      { name: "Undefined", none: true, subcategories: [{ name: "Undefined", blueprints: ["Loose One"] }] },
    ]);
  });
});

it("says so when a file is not a save", () => {
  for (const bad of [new ArrayBuffer(0), new TextEncoder().encode("This is only text. ".repeat(50)).buffer as ArrayBuffer]) expect(() => Save.read(bad)).toThrow(SaveError);
  const whole = makeSave("x", saved, GROUPS, "1.2");
  expect(() => Save.read(whole.slice(0, whole.byteLength - 20)).categories).toThrow(SaveError);
});

describe("the groups of blueprints", () => {
  const names = (list: string[], groups = GROUPS) =>
    Save.read(makeSave("x", saved, groups, "1.2"))
      .group(list.map((name) => ({ name })))
      .map((g) => [g.name, g.subcategories.map((s) => [s.name, s.blueprints.map((b) => b.name)])]);
  it("keeps the order of the game, and leaves out what is not there", () => {
    expect(names(["Straight Track", "New 10", "New 9", "Station", "Größe"])).toEqual([
      ["Factory", [["Zweite Säule ★", ["Größe"]]]],
      ["Transport", [["Trains", ["Station", "Straight Track"]]]],
      ["Undefined", [["Undefined", ["New 9", "New 10"]]]],
    ]);
  });
  it("work without a category", () => {
    expect(names(["B", "A"], [])).toEqual([["Undefined", [["Undefined", ["A", "B"]]]]]);
  });
  it("work without a save", () => {
    const blueprints = ["B 10", "A", "B 9"].map((name) => ({ name }));
    expect(Save.ungrouped(blueprints)).toEqual([
      { name: "Undefined", none: true, subcategories: [{ name: "Undefined", blueprints: [{ name: "A" }, { name: "B 9" }, { name: "B 10" }] }] },
    ]);
  });
});
