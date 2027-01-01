import fs from "node:fs";
import path from "node:path";
import { Parser } from "@etothepii/satisfactory-file-parser";
import { describe, expect, it } from "vitest";
import {
  kindOf,
  Belt,
  Building,
  Extractor,
  Factory,
  Merger,
  Pipe,
  PriorityMerger,
  ProgrammableSplitter,
  SmartSplitter,
  Splitter,
  Item,
  type FactoryData,
  type BuildingData,
} from "../src/factory/index.js";
import { readBlueprint } from "../src/blueprint/read.js";
import { writeBlueprint } from "../src/blueprint/write.js";
import { portsOf } from "../src/factory/draw.js";
import { Model, type Vec3 } from "../src/model/index.js";

const ports = (b: Pick<BuildingData, "type" | "rules" | "priorities">) => {
  const { shape } = kindOf(b.type);
  return shape.is === "box" && shape.ports ? portsOf(b, shape.ports) : [];
};

describe("the ports of splitters and mergers", () => {
  it("are one input and three outputs, or the other way round", () => {
    expect(ports({ type: "ConveyorAttachmentSplitter" })).toEqual([
      { way: [-1, 0], out: false },
      { way: [1, 0], out: true },
      { way: [0, 1], out: true },
      { way: [0, -1], out: true },
    ]);
    expect(ports({ type: "ConveyorAttachmentMerger" }).map((p) => p.out)).toEqual([false, false, false, true]);
  });

  it("have the rules of a Smart Splitter, and those of a new one if the file has none", () => {
    const rules = (b: Pick<BuildingData, "rules">) => ports({ type: "ConveyorAttachmentSplitterSmart", ...b }).map((p) => p.rules);
    expect(rules({})).toEqual([undefined, ["any"], ["none"], ["none"]]);
    expect(
      rules({
        rules: [
          { output: "Output1", rule: "item", item: "Desc_IronPlate" },
          { output: "Output3", rule: "undefined" },
          { output: "Output3", rule: "overflow" },
        ],
      }),
    ).toEqual([undefined, ["item"], ["none"], ["undefined", "overflow"]]);
  });

  it("have the priorities of a Priority Merger, which are all low in a new one", () => {
    const priorities = (b: Pick<BuildingData, "priorities">) => ports({ type: "ConveyorAttachmentMergerPriority", ...b }).map((p) => p.priority);
    expect(priorities({})).toEqual([0, 0, 0, undefined]);
    expect(priorities({ priorities: [0, 2, 1] })).toEqual([0, 2, 1, undefined]);
  });

  it("have the settings of each class, on the side that a person sees", () => {
    expect(ports(new Splitter())).toEqual(ports({ type: "ConveyorAttachmentSplitter" }));
    expect(ports(new Merger())).toEqual(ports({ type: "ConveyorAttachmentMerger" }));
    // Without a setting, they are as the new ones of the game.
    expect(ports(new SmartSplitter())).toEqual(ports({ type: "ConveyorAttachmentSplitterSmart" }));
    expect(ports(new ProgrammableSplitter())).toEqual(ports({ type: "ConveyorAttachmentSplitterProgrammable" }));
    expect(ports(new PriorityMerger())).toEqual(ports({ type: "ConveyorAttachmentMergerPriority" }));
    // Output2 and Input2 are on the right, and Output3 and Input3 on the left.
    expect(new SmartSplitter({ left: Item.of("Desc_IronPlate"), right: "overflow" }).rules).toEqual([
      { output: "Output1", rule: "any" },
      { output: "Output2", rule: "overflow" },
      { output: "Output3", rule: "item", item: "Desc_IronPlate" },
    ]);
    expect(new ProgrammableSplitter({ center: [Item.of("Desc_Wire"), Item.of("Desc_Cable")], left: ["overflow"] }).rules).toEqual([
      { output: "Output1", rule: "item", item: "Desc_Wire" },
      { output: "Output1", rule: "item", item: "Desc_Cable" },
      { output: "Output3", rule: "overflow" },
    ]);
    expect(new PriorityMerger({ center: "high", right: "medium" }).priorities).toEqual([2, 1, 0]);
  });

  it("can change their settings until they are in a factory", () => {
    const smart = new SmartSplitter({ left: "overflow" }),
      programmable = new ProgrammableSplitter(),
      merger = new PriorityMerger({ right: "medium" });
    smart.center = Item.of("Desc_Wire");
    smart.right = "undefined";
    programmable.left = [Item.of("Desc_Wire"), "overflow"];
    merger.left = "high";
    expect([smart.center, smart.left, smart.right]).toEqual([Item.of("Desc_Wire"), "overflow", "undefined"]);
    expect([programmable.center, programmable.left, programmable.right]).toEqual([["any"], [Item.of("Desc_Wire"), "overflow"], ["none"]]);
    expect([merger.center, merger.left, merger.right]).toEqual(["low", "high", "medium"]);
    expect(() => (smart.left = "nothing" as never)).toThrow("no setting nothing");
    new Factory({ buildings: [smart, merger] });
    expect(() => (smart.left = "any")).toThrow("is in a factory");
    expect(() => (merger.left = "low")).toThrow("is in a factory");
  });

  it("can't have a setting that the game does not have", () => {
    expect(() => new SmartSplitter({ left: "Desc_Nothing" })).toThrow("no setting Desc_Nothing");
    expect(() => new Building("ConveyorAttachmentSplitterSmart")).toThrow("new SmartSplitter");
  });

  it("come from the lines that meet there", () => {
    const at: Vec3 = [0, 2, 0],
      through = { path: [[-8, 2, 0], [8, 2, 0]] as Vec3[] }, // prettier-ignore
      aside = { path: [[0, 2, 0], [0, 2, 5], [0, 9, 5]] as Vec3[], rules: ["overflow" as const] }, // prettier-ignore
      elsewhere = { path: [[-8, 6, 0], [8, 6, 0]] as Vec3[] }; // prettier-ignore
    expect(Model.portsAt(at, [through, aside, elsewhere], { merges: false })).toEqual([
      { way: [-1, 0], out: false },
      { way: [1, 0], out: true },
      { way: [0, 1], out: true, rules: ["overflow"] },
      // Nothing goes out at the free side of a Smart Splitter.
      { way: [-0, -1], out: true, rules: ["none"] },
    ]);
  });

  it("are also at the sides without a line, out of a splitter and into a merger", () => {
    const at: Vec3 = [0, 2, 0],
      line = (...path: Vec3[]) => ({ path }),
      outs = (merges: boolean, ...lines: { path: Vec3[] }[]) => Model.portsAt(at, lines, { merges }).map((p) => p.out);
    expect(outs(false, line([-8, 2, 0], [8, 2, 0]), line(at, [0, 2, 5]))).toEqual([false, true, true, true]);
    expect(outs(true, line([-8, 2, 0], [8, 2, 0]), line([0, 2, 5], at))).toEqual([false, true, false, false]);
    // With one line, only the plan knows which of the two it is.
    expect(outs(false, line([-8, 2, 0], [8, 2, 0]))).toEqual([false, true, true, true]);
    expect(outs(true, line([-8, 2, 0], [8, 2, 0]))).toEqual([false, true, false, false]);
  });
});

it("reads the rules and the priorities of a file", () => {
  const building = (type: string, x: number): BuildingData => ({ id: type, type, position: [x, 2, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] }),
    blueprint: FactoryData = {
      ...readBlueprint("x", new Uint8Array(fs.readFileSync(path.join(import.meta.dirname, "fixtures/container-and-belts.sbp"))).buffer),
      buildings: [building("ConveyorAttachmentSplitterSmart", 0), building("ConveyorAttachmentMergerPriority", 8)],
    },
    { sbp, sbpcfg } = writeBlueprint(blueprint),
    parsed = Parser.ParseBlueprintFiles("x", sbp.buffer, sbpcfg.buffer),
    property = (name: string, type: string, value: unknown) => ({ type, name, propertyTagType: { name: type, children: [] }, value }),
    rule = (item: string, output: number) => ({
      type: "SplitterSortRule",
      properties: {
        ItemClass: property("ItemClass", "ObjectProperty", { levelName: "", pathName: item }),
        OutputIndex: property("OutputIndex", "IntProperty", output),
      },
    }),
    list = (name: string, of: object, more: object) => ({ type: "ArrayProperty", name, propertyTagType: { name: "ArrayProperty", children: [of] }, ...more });
  for (const o of parsed.objects as unknown as { typePath: string; properties: Record<string, unknown> }[]) {
    if (o.typePath.endsWith("SplitterSmart_C")) {
      const struct = { name: "StructProperty", children: [{ name: "SplitterSortRule", children: [] }] };
      o.properties.mSortRules = list("mSortRules", struct, {
        structTag: {
          propertyName: "mSortRules",
          binarySize: 0,
          propertyTagType: struct,
          propertyType: "StructProperty",
          index: 0,
          subtype: "SplitterSortRule",
          structGuid: [0, 0, 0, 0],
        },
        values: [
          rule("/Game/FactoryGame/Resource/FilteringRules/Desc_Overflow.Desc_Overflow_C", 0),
          rule("/Game/FactoryGame/Resource/FilteringRules/Desc_AnyUndefined.Desc_AnyUndefined_C", 1),
          rule("/Game/FactoryGame/Resource/Parts/IronPlate/Desc_IronPlate.Desc_IronPlate_C", 2),
        ],
      });
    }
    if (o.typePath.endsWith("MergerPriority_C")) o.properties.mInputPriorities = list("mInputPriorities", { name: "IntProperty", children: [] }, { values: [0, 2, 1] });
  }
  const parts: Uint8Array[] = [];
  let head = new Uint8Array();
  Parser.WriteBlueprintFiles(
    parsed,
    (h) => (head = h),
    (c) => parts.push(c),
  );
  const [splitter, merger] = readBlueprint("x", new Uint8Array(Buffer.concat([head, ...parts])).buffer).buildings;
  expect(splitter.rules).toEqual([
    { output: "Output1", rule: "overflow" },
    { output: "Output2", rule: "undefined" },
    { output: "Output3", rule: "item", item: "Desc_IronPlate" },
  ]);
  expect(merger.priorities).toEqual([0, 2, 1]);
});

it("has an opening for each belt, also where no saved file shows it", () => {
  expect(new PriorityMerger().inputs.map((p) => p.name).sort()).toEqual(["Input1", "Input2", "Input3"]);
});
it("joins both ends of a belt in a factory", () => {
  const splitter = new Splitter({ id: "s", at: [0, 1, 0] }),
    belt = new Belt([[-4, 1, 0], splitter.inputs[0]], { id: "b" }),
    factory = new Factory({ buildings: [splitter, belt] }),
    end = (f: Factory) => f.buildings.find((b) => b.id === "s")!.ends!.find((e) => e.name === "Input1")!.to;
  expect(end(factory)).toEqual(["b", "ConveyorAny1"]);
  // Another belt in its place joins it too.
  expect(end(factory.with({ buildings: [factory.buildings[0], new Belt([[-4, 1, 0], splitter.inputs[0]], { id: "c" })] }))).toEqual(["c", "ConveyorAny1"]);
  // An extractor has no openings in the data, but it knows what joins it.
  const well = new Extractor("FrackingExtractor", { id: "w", item: Item.of("Desc_Water") }),
    opening = { building: well, name: "Out", pipe: true, at: [0, 2, 2] as [number, number, number], way: [0, 0, 1] as [number, number, number], items: [] };
  expect(new Factory({ buildings: [well, new Pipe([opening, [0, 2, 9]])] }).analysis.net.get(Item.of("Desc_Water"))).toBe(60);
  expect(() => new Belt([well.outputs[0], [0, 2, 9]])).toThrow("an opening that the building does not have");
});
