import { SaveEntity } from "@etothepii/satisfactory-file-parser";
import { describe, expect, it } from "vitest";
import { building } from "../src/blueprint/read.js";
import { listOf, numberOf, pathOf, pointOf } from "../src/blueprint/properties.js";

function entity(type: string, properties: SaveEntity["properties"]) {
  const o = new SaveEntity(`/Game/X/Build_${type}.Build_${type}_C`, "Persistent_Level", `Persistent_Level:PersistentLevel.Build_${type}_C_1`);
  o.transform = { translation: { x: 100, y: 200, z: 300 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale3d: { x: 1, y: 1, z: 1 } };
  o.properties = properties;
  o.specialProperties = { type: "EmptySpecialProperties" };
  return o;
}
const P = (value: unknown) => ({ type: "", name: "", propertyTagType: { name: "", children: [] }, value });
const list = (values: unknown[]) => ({ type: "", name: "", propertyTagType: { name: "", children: [] }, values });

describe("building", () => {
  it("reads the recipe, the clock speed, the length and the paint", () => {
    const b = building(
      entity("ConstructorMk1", {
        mCurrentRecipe: P({ pathName: "/Game/R/Recipe_IronPlate.Recipe_IronPlate_C" }),
        mPendingPotential: P(1.5),
        mLength: P(800),
        mCustomizationData: P({ properties: { SwatchDesc: P({ pathName: "/Game/S/SwatchDesc_Concrete.SwatchDesc_Concrete_C" }) } }),
      }),
    );
    expect(b).toMatchObject({ type: "ConstructorMk1", position: [1, 3, 2], recipe: "Recipe_IronPlate", clock: 1.5, length: 8, paint: "Concrete" });
  });

  it("reads the end of a lift, and zero if the file does not have it", () => {
    expect(building(entity("ConveyorLiftMk1", { mTopTransform: P({ properties: { Translation: P({ x: 0, y: 0, z: 400 }) } }) })).top).toEqual([0, 4, 0]);
    expect(building(entity("ConveyorLiftMk1", { mTopTransform: P({ properties: {} }) })).top).toEqual([0, 0, 0]);
  });

  it("reads the two ends of a wire", () => {
    const o = entity("PowerLine", {
      mWireInstances: list([{ properties: { CachedRelativeLocations: list([P({ x: 0, y: 0, z: 0 }), P({ x: 100, y: 0, z: 0 })]) } }]),
    });
    const end = (name: string) => ({ levelName: "", pathName: `Level.${name}.PowerConnection` });
    o.specialProperties = { type: "PowerLineSpecialProperties", source: end("A"), target: end("B") };
    expect(building(o)).toMatchObject({
      wire: ["Level.A", "Level.B"],
      line: [
        [1, 3, 2],
        [2, 3, 2],
      ],
    });
  });
});

describe("the properties of an object", () => {
  it("gives nothing for a value of an unexpected shape", () => {
    const o = { properties: { text: P("x"), nothing: P(null), number: P(3) } };
    expect(numberOf(o, "text")).toBeUndefined();
    expect(numberOf(o, "number")).toBe(3);
    expect(pathOf(o, "number")).toBeUndefined();
    expect(listOf(o, "text")).toEqual([]);
    expect(pointOf(o, "nothing")).toEqual({ x: 0, y: 0, z: 0 });
    for (const bad of [undefined, null, 1, "x", {}]) expect(listOf(bad, "text")).toEqual([]);
  });
});
