import { describe, expect, it } from "vitest";
import { type Building, type End } from "../src/blueprint/index.js";
import { idleBelts } from "../src/blueprint/idle.js";

const building = (id: string, type: string, ends: End[], recipeClass?: string): Building => ({
  ...{ id, type, position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1], ends, recipeClass },
});
const end = (name: string, to?: [string, string], pipe = false): End => ({ name, pipe, ...(to && { to }) });
const belt = (id: string, from?: [string, string], to?: [string, string]) => building(id, "ConveyorBeltMk1", [end("ConveyorAny0", from), end("ConveyorAny1", to)]);
/** Sulfur goes in, and a line passes a merger behind the refinery. */
const refinery = (recipe?: string) => [
  belt("in", undefined, ["r", "Input0"]),
  building("r", "OilRefinery", [end("Input0", ["in", "ConveyorAny1"]), end("Output0", ["out", "ConveyorAny0"])], recipe),
  belt("out", ["r", "Output0"], ["m", "Input1"]),
  belt("before", undefined, ["m", "Input2"]),
  building("m", "ConveyorAttachmentMerger", [end("Input1", ["out", "ConveyorAny1"]), end("Input2", ["before", "ConveyorAny1"]), end("Output1", ["after", "ConveyorAny0"])]),
  belt("after", ["m", "Output1"]),
];

describe("idleBelts", () => {
  it("finds the line behind a refinery that makes only a fluid", () => {
    expect([...idleBelts(refinery("Recipe_SulfuricAcid"))].sort()).toEqual(["after", "before", "m", "out"]);
  });
  it("finds a belt to a machine that needs only fluids", () => {
    expect([...idleBelts(refinery("Recipe_Plastic"))]).toEqual(["in"]);
  });
  it("says nothing about a machine without a recipe, or belts without a machine", () => {
    expect(idleBelts(refinery()).size).toBe(0);
    expect(idleBelts([belt("a", undefined, ["b", "ConveyorAny0"]), belt("b", ["a", "ConveyorAny1"])]).size).toBe(0);
  });
});
