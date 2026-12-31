import fs from "node:fs";
import path from "node:path";
import { Parser } from "@etothepii/satisfactory-file-parser";
import { describe, expect, it } from "vitest";
import { kindOf, type Blueprint, type BuildingData } from "../src/blueprint/index.js";
import { readBlueprint } from "../src/blueprint/read.js";
import { writeBlueprint } from "../src/blueprint/write.js";
import { portsOf } from "../src/blueprint/draw.js";
import * as THREE from "three";
import { beltJoint, merger, portsAt, priorityMerger, programmableSplitter, smartSplitter, splitter, type Group, type Vec3 } from "../src/model/index.js";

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

  it("are the same in the functions for each building of the game", () => {
    /** The corners of all that a function draws. */
    const drawn = (draw: (group: Group) => void) => {
        const group = new THREE.Group();
        draw(group);
        group.updateMatrixWorld(true);
        const corners: string[] = [];
        group.traverse((o) => {
          const at = (o as THREE.Mesh).geometry?.getAttribute("position");
          for (let i = 0; i < (at?.count ?? 0); i++) corners.push(new THREE.Vector3().fromBufferAttribute(at, i).applyMatrix4(o.matrixWorld).toArray().map((v) => (Math.round(v * 1e3) / 1e3 || 0)).join()); // prettier-ignore
        });
        return corners.sort();
      },
      inFile = (b: Pick<BuildingData, "type" | "rules" | "priorities">) => drawn((g) => beltJoint(g, { ports: ports(b) }));
    expect(drawn(splitter)).toEqual(inFile({ type: "ConveyorAttachmentSplitter" }));
    expect(drawn(merger)).toEqual(inFile({ type: "ConveyorAttachmentMerger" }));
    expect(drawn(smartSplitter)).toEqual(inFile({ type: "ConveyorAttachmentSplitterSmart" }));
    expect(drawn(priorityMerger)).toEqual(inFile({ type: "ConveyorAttachmentMergerPriority" }));
    // Output2 and Input2 are on the right, and Output3 and Input3 on the left.
    expect(drawn((g) => programmableSplitter(g, { center: ["item"], right: ["undefined"], left: ["item", "overflow"] }))).toEqual(
      inFile({
        type: "ConveyorAttachmentSplitterProgrammable",
        rules: [
          { output: "Output1", rule: "item" },
          { output: "Output2", rule: "undefined" },
          { output: "Output3", rule: "item" },
          { output: "Output3", rule: "overflow" },
        ],
      }),
    );
    expect(drawn((g) => priorityMerger(g, { center: "high", right: "medium" }))).toEqual(inFile({ type: "ConveyorAttachmentMergerPriority", priorities: [2, 1, 0] }));
  });

  it("come from the lines that meet there", () => {
    const at: Vec3 = [0, 2, 0],
      through = { path: [[-8, 2, 0], [8, 2, 0]] as Vec3[] }, // prettier-ignore
      aside = { path: [[0, 2, 0], [0, 2, 5], [0, 9, 5]] as Vec3[], rules: ["overflow" as const] }, // prettier-ignore
      elsewhere = { path: [[-8, 6, 0], [8, 6, 0]] as Vec3[] }; // prettier-ignore
    expect(portsAt(at, [through, aside, elsewhere], { merges: false })).toEqual([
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
      outs = (merges: boolean, ...lines: { path: Vec3[] }[]) => portsAt(at, lines, { merges }).map((p) => p.out);
    expect(outs(false, line([-8, 2, 0], [8, 2, 0]), line(at, [0, 2, 5]))).toEqual([false, true, true, true]);
    expect(outs(true, line([-8, 2, 0], [8, 2, 0]), line([0, 2, 5], at))).toEqual([false, true, false, false]);
    // With one line, only the plan knows which of the two it is.
    expect(outs(false, line([-8, 2, 0], [8, 2, 0]))).toEqual([false, true, true, true]);
    expect(outs(true, line([-8, 2, 0], [8, 2, 0]))).toEqual([false, true, false, false]);
  });
});

it("reads the rules and the priorities of a file", () => {
  const building = (type: string, x: number): BuildingData => ({ id: type, type, position: [x, 2, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] }),
    blueprint: Blueprint = {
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
