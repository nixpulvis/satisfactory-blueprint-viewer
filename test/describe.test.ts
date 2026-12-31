import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { type BuildingData } from "../src/blueprint/index.js";
import { describeBuilding } from "../src/blueprint/describe.js";
import { drawBlueprint } from "../src/blueprint/draw.js";
import { readBlueprint } from "../src/blueprint/read.js";
import { modOf } from "../src/blueprint/read.js";
import { Model } from "../src/model/index.js";
import { keys } from "./keys.js";

const file = (name: string) => {
  const b = fs.readFileSync(path.join(import.meta.dirname, "fixtures", name));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
};
const open = (name: string) => readBlueprint(name, file(name + ".sbp"));
const make = (type: string, more: Partial<BuildingData> = {}): BuildingData => ({
  id: type + Math.random(),
  type,
  position: [0, 0, 0],
  rotation: [0, 0, 0, 1],
  scale: [1, 1, 1],
  ...more,
});
const tell = (b: BuildingData, buildings = [b]) => describeBuilding(b, { buildings });
const draw = (buildings: BuildingData[]) => {
  const model = new Model(undefined as unknown as HTMLElement);
  return { model, ...drawBlueprint(model, { buildings } as Parameters<typeof drawBlueprint>[1]) };
};
const down = (x: number, z: number) => new THREE.Ray(new THREE.Vector3(x, 100, z), new THREE.Vector3(0, -1, 0));

describe("describeBuilding", () => {
  it("tells what a machine makes at its clock speed", () => {
    const about = tell(make("ConstructorMk1", { recipe: "Recipe_IronPlate", clock: 0.5 }));
    expect(about).toMatchObject({ name: "Constructor", group: "Machines", guess: false, count: 1 });
    expect(keys(about.recipe)).toEqual({ name: "Iron Plate", in: [{ item: "Desc_IronIngot", perMinute: 15 }], out: [{ item: "Desc_IronPlate", perMinute: 10 }] });
    expect(about.facts).toContainEqual(["Clock speed", "50%"]);
    expect(about.facts).toContainEqual(["Size (width × length × height)", "8 × 10 × 8.5 m"]);
    expect(tell(make("ConveyorBeltMk1")).facts).toContainEqual(["Speed", "up to 60 items/min"]);
    expect(about.numbers).toContainEqual(["Power Consumption", "1.6 MW"]);
    expect(about.color).toBeUndefined();
  });

  it("has the text and the power of the game", () => {
    expect(tell(make("PipeHyperStart")).description).toBe("Powers up a Hypertube system and allows it to be entered.");
    expect(
      tell(
        make("PipeHyper", {
          path: [
            [0, 0, 0],
            [0, 0, 6],
          ],
        }),
      ).facts,
    ).toContainEqual(["Length", "6 m"]);
  });

  it("shows what the file says about a building of a mod, with one color for each mod", () => {
    const { buildings } = open("mod-circuitry"),
      all = buildings.map((b) => tell(b, buildings));
    expect(all.every((a) => a.mod === "FicsitWiremod" && a.guess && a.color === all[0].color)).toBe(true);
    expect(all[0].color).toMatch(/^#[0-9a-f]{6}$/);
    expect(all[0].name).toBe("AND Gate");
    expect(all[0].facts).toContainEqual(["Class in the game's files", "AND_Gate"]);
  });

  it("does not believe that a mod's building is the one of the game with the same name", () => {
    const about = tell(make("ConstructorMk1", { mod: "Other" }));
    expect(about.description).toBeUndefined();
    expect(about.facts.some(([name]) => name.startsWith("Size"))).toBe(false);
  });

  it("tells that it does not know a building of a newer game", () => {
    expect(tell(make("SomethingNew"))).toMatchObject({ name: "Something New", guess: true, color: "#b07cff" });
  });
});

it("finds the mod in the path of a class", () => {
  expect(modOf("/Game/FactoryGame/Buildable/Factory/SmelterMk1/Build_SmelterMk1.Build_SmelterMk1_C")).toBeUndefined();
  expect(modOf("/Script/FactoryGame.FGBuildableWire")).toBeUndefined();
  expect(modOf("/Script/SomeMod.Thing")).toBe("SomeMod");
  expect(modOf("/FicsitWiremod/Buildings/Build_X.Build_X_C")).toBe("FicsitWiremod");
  expect(modOf("")).toBeUndefined();
});

describe("pick", () => {
  it("finds each building of a blueprint below its middle", () => {
    const smelter = make("SmelterMk1"),
      store = make("StorageContainerMk1", { position: [20, 0, 0] }),
      belt = make("ConveyorBeltMk1", {
        position: [40, 1, 0],
        path: [
          [0, 0, 0],
          [0, 0, 8],
        ],
      }),
      { pick, layers } = draw([smelter, store, belt]);
    expect(pick(down(0, 0))).toBe(smelter);
    expect(pick(down(20, 0))).toBe(store);
    expect(pick(down(40, 4))).toBe(belt);
    expect(pick(down(60, 0))).toBeUndefined();
    layers.belts!.visible = false;
    expect(pick(down(40, 4))).toBeUndefined();
  });

  it("sees a machine through a roof, but a roof in front of a floor", () => {
    const roof = [0, 8].map((x) => make("Roof_8x8_01", { position: [x, 12, 0] })),
      floor = [0, 8].map((x) => make("Foundation_8x1_01", { position: [x, 0, 0] })),
      machine = make("SmelterMk1", { position: [0, 0.5, 0] }),
      { pick } = draw([...roof, ...floor, machine]);
    expect(pick(down(0, 0))).toBe(machine);
    expect(pick(down(8, 0))).toBe(roof[1]);
  });

  it("finds a wire a little beside it", () => {
    const wire = make("PowerLine", {
      wire: ["a", "b"],
      line: [
        [0, 5, 0],
        [10, 5, 0],
      ],
    });
    expect(draw([wire]).pick(down(5, 0.2))).toBe(wire);
  });

  it("marks a building, and takes the mark away", () => {
    const smelter = make("SmelterMk1"),
      { model, mark } = draw([smelter]),
      before = model.root.children.length;
    mark("chosen", smelter);
    mark("hover", smelter);
    expect(model.root.children).toHaveLength(before + 2);
    mark("chosen");
    mark("hover");
    expect(model.root.children).toHaveLength(before);
  });
});

it("turns the mouth of a hypertube entrance away from its tube", () => {
  const tube = (z: number) =>
      make("PipeHyper", {
        path: [
          [0, 0, 0],
          [0, 0, z],
        ],
      }),
    front = (z: number) => {
      const { model } = draw([make("PipeHyperStart"), ...(z ? [tube(z)] : [])]),
        box = new THREE.Box3();
      model.root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh && (m.material as THREE.MeshBasicMaterial).color.getHex() === 0xfa9549) box.expandByObject(m);
      });
      return Math.sign(box.getCenter(new THREE.Vector3()).z);
    };
  expect(front(10)).toBe(-1);
  expect(front(-10)).toBe(1);
});

it("keeps a hypertube entrance above a floor that is 1.5 m below its middle", () => {
  expect(draw([make("PipeHyperStart")]).size.min.y).toBeGreaterThan(-1.5);
});

it("puts a floor hole around the floor that it is in, at its top or in its middle", () => {
  const floor = make("Foundation_8x2_01", { position: [0, 5, 0] });
  for (const y of [5, 6]) {
    const hole = make("FoundationPassthrough_Lift", { position: [2, y, 1] }),
      { pick, layers } = draw([floor, hole]);
    expect(pick(down(2, 1))).toBe(hole);
    expect(pick(down(-2, 1))).toBe(floor);
    const { min, max } = new THREE.Box3().setFromObject(layers.belts!);
    expect(max.y - 6).toBeCloseTo(4 - min.y);
    expect(max.x - min.x).toBeCloseTo(3);
  }
});
