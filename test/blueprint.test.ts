import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BlueprintError, countBuildings, countRecipes, curve, kindOf, readBlueprint } from "../src/blueprint/index.js";

const file = (name: string) => {
  const b = fs.readFileSync(path.join(import.meta.dirname, "fixtures", name));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
};
const open = (name: string) => readBlueprint(name, file(name + ".sbp"), file(name + ".sbpcfg"));

describe("readBlueprint", () => {
  it("reads the buildings, the belts and the cost", () => {
    const b = open("container-and-belts");
    expect(countBuildings(b).map(({ name, count }) => [name, count])).toEqual([
      ["Storage Container", 1],
      ["Conveyor Belt Mk.1", 4],
      ["Stackable Conveyor Pole", 3],
      ["Conveyor Pole", 2],
    ]);
    expect(b.cost).toEqual([
      ["Iron Plate", 49],
      ["Iron Rod", 18],
      ["Concrete", 8],
    ]);
    expect(b.description).toBe("u-1-1-single-container-2");
    expect(b.designer).toEqual([6, 6, 6]);
    const belts = b.buildings.filter((x) => x.path);
    expect(belts).toHaveLength(4);
    for (const { path } of belts) expect(path!.length).toBeGreaterThan(1);
  });

  it("reads a file of game version 1.2", () => {
    const b = open("two-foundations-1-2");
    expect(countBuildings(b)).toMatchObject([{ name: "Foundation 1m", count: 2, layer: "floors" }]);
  });

  it("does not need the .sbpcfg file, and passes over one that is broken", () => {
    const alone = readBlueprint("x", file("container-and-belts.sbp"));
    expect(alone.description).toBe("");
    expect(alone.buildings).toHaveLength(10);
    expect(readBlueprint("x", file("container-and-belts.sbp"), new ArrayBuffer(3)).buildings).toHaveLength(10);
  });

  it("shows the buildings of a mod as a guess", () => {
    const list = countBuildings(open("mod-circuitry"));
    expect(list).toHaveLength(5);
    expect(list.every((k) => k.guess)).toBe(true);
  });

  it("says so when a file is not a blueprint", () => {
    for (const bad of [new ArrayBuffer(0), new TextEncoder().encode("This is only text. ".repeat(50)).buffer as ArrayBuffer, file("container-and-belts.sbp").slice(0, 900)])
      expect(() => readBlueprint("x", bad)).toThrow(BlueprintError);
  });
});

describe("curve", () => {
  it("keeps a straight belt as two points", () => {
    expect(
      curve([
        { at: [0, 0, 0], arrive: [1, 0, 0], leave: [1, 0, 0] },
        { at: [8, 0, 0], arrive: [1, 0, 0], leave: [1, 0, 0] },
      ]),
    ).toEqual([
      [0, 0, 0],
      [8, 0, 0],
    ]);
  });

  it("bends in the direction of the ends", () => {
    const c = curve([
      { at: [0, 0, 0], arrive: [6, 0, 0], leave: [6, 0, 0] },
      { at: [4, 0, 4], arrive: [0, 0, 6], leave: [0, 0, 6] },
    ]);
    expect(c.at(-1)).toEqual([4, 0, 4]);
    const [x, , z] = c[Math.floor(c.length / 2)];
    expect(x).toBeGreaterThan(z);
  });
});

it("counts the machines of each recipe and clock speed", () => {
  const m = (id: string, clock?: number) => ({ id, type: "ConstructorMk1", position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1], recipe: "Iron Rod", clock }) as const;
  const b = { ...open("two-foundations-1-2"), buildings: [m("a"), m("b"), m("c", 0.5)] as never };
  expect(countRecipes(b).map(({ count, clock }) => [count, clock])).toEqual([
    [2, undefined],
    [1, 0.5],
  ]);
});

it("gives a building that it does not know a name", () => {
  expect(kindOf("Something_New_Mk2")).toMatchObject({ layer: "other", guess: true });
});
