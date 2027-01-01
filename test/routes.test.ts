import { describe, expect, it } from "vitest";
import type { FactoryData, BuildingData, End } from "../src/factory/index.js";
import { routesOf } from "../src/production/routes.js";
import { keys } from "./keys.js";

const end = (name: string, to?: string, pipe = false): End => ({ name, pipe, ...(to && { to: to.split(" ") as [string, string] }) });
const building = (id: string, type: string, ends: End[], more: Partial<BuildingData> = {}): BuildingData => ({
  id,
  type,
  position: [0, 0, 0],
  rotation: [0, 0, 0, 1],
  scale: [1, 1, 1],
  ends,
  ...more,
});
const belt = (id: string, from?: string, to?: string) => building(id, "ConveyorBeltMk1", [end("ConveyorAny0", from), end("ConveyorAny1", to)], { path: [[0, 0, 0], [4, 0, 0]] }); // prettier-ignore
const maker = (id: string, recipe: string) => building(id, "ConstructorMk1", [end("Input0"), end("Output0")], { recipe: "Recipe_" + recipe });
const blueprint = (...buildings: BuildingData[]): FactoryData => ({ name: "x", description: "", designer: [4, 4, 4], cost: [], buildings, gameBuild: 0 });

describe("routesOf", () => {
  it("follows the items through belts and splitters", () => {
    const b = blueprint(
      belt("in", undefined, "rod Input0"),
      maker("rod", "IronRod"),
      belt("between", "rod Output0", "s Input1"),
      building("s", "ConveyorAttachmentSplitter", [end("Input1"), end("Output1"), end("Output2")]),
      belt("a", "s Output1", "one Input0"),
      belt("b", "s Output2", "two Input0"),
      maker("one", "Screw"),
      maker("two", "Screw"),
      belt("c", "one Output0", "m Input1"),
      belt("d", "two Output0", "m Input2"),
      building("m", "ConveyorAttachmentMerger", [end("Input1"), end("Input2"), end("Output1")]),
      belt("out", "m Output1"),
    );
    expect(keys(routesOf(b))).toEqual([
      { to: "rod", item: "Desc_IronIngot" },
      { from: "rod", to: "one", item: "Desc_IronRod" },
      { from: "rod", to: "two", item: "Desc_IronRod" },
      { from: "one", item: "Desc_IronScrew" },
      { from: "two", item: "Desc_IronScrew" },
    ]);
  });
  it("does not go against a belt", () => {
    // The second machine joins the belt behind the splitter, thus nothing of it comes to the first screws.
    const b = blueprint(
      maker("rod", "IronRod"),
      maker("late", "IronRod"),
      belt("r", "rod Output0", "s Input1"),
      building("s", "ConveyorAttachmentSplitter", [end("Input1"), end("Output1"), end("Output2")]),
      belt("a", "s Output1", "one Input0"),
      belt("b", "s Output2", "m Input1"),
      belt("l", "late Output0", "m Input2"),
      building("m", "ConveyorAttachmentMerger", [end("Input1"), end("Input2"), end("Output1")]),
      belt("c", "m Output1", "two Input0"),
      maker("one", "Screw"),
      maker("two", "Screw"),
    );
    const rods = routesOf(b).filter((r) => r.item.key === "Desc_IronRod");
    expect(rods.map((r) => [r.from, r.to])).toEqual([["rod", "one"], ["rod", "two"], ["late", "two"]]); // prettier-ignore
  });
  it("ends at a sink, also from a machine without a belt", () => {
    const b = blueprint(maker("rod", "IronRod"), building("sink", "ResourceSink", [end("Input0", "rod Output0")]));
    expect(keys(routesOf(b))).toContainEqual({ from: "rod", to: "sink", item: "Desc_IronRod" });
  });
  it("takes fluids both ways through a pipe", () => {
    const pipe = (id: string, a?: string, z?: string) => building(id, "Pipeline", [end("PipelineConnection0", a, true), end("PipelineConnection1", z, true)], { path: [[0, 0, 0], [4, 0, 0]] }), // prettier-ignore
      b = blueprint(
        building("pump", "WaterPump", [end("FGPipeConnectionFactory", "p PipelineConnection1", true)]),
        pipe("p", "wet PipeInputFactory"),
        building("wet", "OilRefinery", [end("Input0"), end("PipeInputFactory", undefined, true), end("Output0"), end("PipeOutputFactory", undefined, true)], {
          recipe: "Recipe_Alternate_WetConcrete",
        }),
      );
    expect(keys(routesOf(b))).toContainEqual({ from: "pump", to: "wet", item: "Desc_Water" });
  });
});
