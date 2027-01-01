import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { type Blueprint, type BuildingData, type End } from "../src/blueprint/index.js";
import { drawCopy, upperFloor } from "../src/blueprint/copy.js";
import { upgraded } from "../src/blueprint/marks.js";
import { Model, type Vec3 } from "../src/model/index.js";
import { Item } from "../src/plan/index.js";
import { Stack } from "../src/factory/index.js";
import { standing } from "./keys.js";
import { flowsOf, lanesOf } from "../src/plan/lanes.js";
import { pieceOf } from "../src/plan/items.js";

const end = (name: string, to?: [string, string], pipe = false): End => ({ name, pipe, ...(to && { to }) });
const building = (id: string, type: string, position: Vec3, more: Partial<BuildingData> = {}): BuildingData => ({
  id,
  type,
  position,
  rotation: [0, 0, 0, 1],
  scale: [1, 1, 1],
  ...more,
});
const line = (id: string, type: string, position: Vec3, to: Vec3, ends: End[]) => building(id, type, position, { path: [[0, 0, 0], to], ends });
const blueprint = (buildings: BuildingData[]): Blueprint => ({ name: "x", description: "", designer: [2, 2, 2], cost: [], buildings, gameBuild: 0 });
const floor = (id: string, x: number, y: number, z: number, type = "Foundation_8x1_01") => building(id, type, [x, y, z]);

/** An ingot lane with two splitters along x. Each feeds a constructor, and the second one runs at half speed. */
const plates = [
  floor("f1", -4, 0.5, 0),
  floor("f2", 4, 0.5, 0),
  line("in", "ConveyorBeltMk2", [-8, 2, -3], [3, 0, 0], [end("ConveyorAny0"), end("ConveyorAny1", ["s1", "Input1"])]),
  building("s1", "ConveyorAttachmentSplitter", [-4, 2, -3], { ends: [end("Input1"), end("Output1"), end("Output2"), end("Output3")] }),
  line("on", "ConveyorBeltMk2", [-3, 2, -3], [6, 0, 0], [end("ConveyorAny0", ["s1", "Output1"]), end("ConveyorAny1", ["s2", "Input1"])]),
  building("s2", "ConveyorAttachmentSplitter", [4, 2, -3], { ends: [end("Input1"), end("Output1"), end("Output2"), end("Output3")] }),
  line("a", "ConveyorBeltMk1", [-4, 2, -2], [0, 0, 2], [end("ConveyorAny0", ["s1", "Output2"]), end("ConveyorAny1", ["c1", "Input0"])]),
  line("b", "ConveyorBeltMk1", [4, 2, -2], [0, 0, 2], [end("ConveyorAny0", ["s2", "Output2"]), end("ConveyorAny1", ["c2", "Input0"])]),
  building("c1", "ConstructorMk1", [-4, 1, 5], { recipe: "Recipe_IronPlate", ends: [end("Input0"), end("Output0")] }),
  building("c2", "ConstructorMk1", [4, 1, 5], { recipe: "Recipe_IronPlate", clock: 0.5, ends: [end("Input0"), end("Output0")] }),
];

describe("lanesOf", () => {
  it("goes straight through the splitters, up to the place where the next copy joins", () => {
    const [lane] = lanesOf(blueprint(plates)).filter((l) => l.lines.size);
    expect([...lane.lines]).toEqual(["in", "on"]);
    expect(lane.at).toEqual([-8, 2, -3]);
    expect(lane.next).toEqual([5, 2, -3]);
  });
});

describe("a lane that goes on to the next copy", () => {
  const after = line("after", "ConveyorBeltMk2", [5, 2, -3], [3, 0, 0], [end("ConveyorAny0", ["s2", "Output1"]), end("ConveyorAny1")]),
    // Both ends of each connection know the other one, as in a file of the game.
    links = [...plates, after].flatMap((b) => (b.ends ?? []).flatMap((e) => (e.to ? [{ at: e.to, from: [b.id, e.name] as [string, string] }] : []))),
    whole = blueprint([...plates, after].map((b) => ({ ...b, ends: b.ends?.map((e) => ({ ...e, to: e.to ?? links.find((l) => l.at[0] === b.id && l.at[1] === e.name)?.from })) })));
  it("is one port", () => {
    expect(
      pieceOf(whole)
        .ports.filter((p) => !p.bare)
        .map((p) => [p.out, p.at]),
    ).toEqual([[false, [-8, 2, -3]]]);
    const [lane] = lanesOf(whole).filter((l) => l.lines.size);
    expect([...lane.lines]).toEqual(["in", "on", "after"]);
    expect(lane.next).toEqual([8, 2, -3]);
  });
  it("needs no belt between two copies, because its ends meet", () => {
    const piece = pieceOf(whole);
    expect(new Stack(standing(piece), { copies: 3 }).joins(lanesOf(whole, piece.ports)).filter((j) => j.port === piece.ports.find((p) => !p.bare))).toEqual([]);
  });
  it("is one port for a pipe too, at the side where the belts come in", () => {
    const pipes = (belt: BuildingData) =>
      blueprint([
        ...[-4, 4].map((x) => floor("f" + x, x, 0.5, 0)),
        line("p0", "Pipeline", [-8, 2.75, 0], [7, 0, 0], [end("PipelineConnection0", undefined, true), end("PipelineConnection1", ["j", "Connection1"], true)]),
        building("j", "PipelineJunction_Cross", [0, 2.75, 0], {
          ends: [
            end("Connection1", ["p0", "PipelineConnection1"], true),
            end("Connection0", ["p1", "PipelineConnection0"], true),
            end("Connection2", ["m", "PipeInputFactory"], true),
          ],
        }),
        line("p1", "Pipeline", [1, 2.75, 0], [7, 0, 0], [end("PipelineConnection0", ["j", "Connection0"], true), end("PipelineConnection1", undefined, true)]),
        building("m", "OilRefinery", [0, 1, 8], {
          recipe: "Recipe_Alternate_PureIronIngot",
          ends: [end("PipeInputFactory", ["j", "Connection2"], true), end("Input0", ["b", "ConveyorAny1"])],
        }),
        belt,
      ]);
    const waterAt = (b: Blueprint) =>
      pieceOf(b)
        .ports.filter((p) => p.pipe)
        .map((p) => p.at[0]);
    expect(waterAt(pipes(line("b", "ConveyorBeltMk1", [-8, 2, 6], [4, 0, 0], [end("ConveyorAny0"), end("ConveyorAny1", ["m", "Input0"])])))).toEqual([-8]);
    expect(waterAt(pipes(line("b", "ConveyorBeltMk1", [8, 2, 6], [-4, 0, 0], [end("ConveyorAny0"), end("ConveyorAny1", ["m", "Input0"])])))).toEqual([8]);
  });
});

describe("a blueprint without its floor", () => {
  const bare = blueprint(plates.filter((b) => !/^f\d/.test(b.id)));
  it("takes whole foundations, and needs a floor of 1 m", () => {
    const { min, max, slab } = pieceOf(bare);
    expect([min, max, slab]).toEqual([[-8, 1, -8], [8, expect.any(Number), 16], 1]);
    const { tight } = pieceOf(bare);
    expect([tight.min[0] >= min[0], tight.max[2] < max[2]]).toEqual([true, true]);
    expect(pieceOf(blueprint(plates)).slab).toBe(0);
  });
  it("stands on that floor in a stack, on each level", () => {
    const piece = pieceOf(bare),
      stack = new Stack(standing(piece), { copies: 2, floors: 2 });
    expect(stack.floorHeight).toBe(12);
    expect([0, 1].map((i) => stack.toWorld([0, piece.min[1], 0], stack.spot(i))[1])).toEqual([1, 13]);
    expect(stack.solid.min[1]).toBe(0);
  });
  it("has an upper floor only if there is one above its machines", () => {
    expect(upperFloor(bare)).toBeUndefined();
    expect(upperFloor(blueprint([...bare.buildings, floor("up", 0, 11.5, 0)]))).toBe(12);
  });
});

describe("the items of the openings", () => {
  /** An assembler for 30 plates and 60 screws in a minute at full speed, with a belt for each. */
  const assembler = (marks: [number, number]) =>
    blueprint([
      ...marks.map((mark, i) => line("b" + i, "ConveyorBeltMk" + mark, [-8, 2 + 5 * i, 0], [6, 0, 0], [end("ConveyorAny0"), end("ConveyorAny1", ["m", "Input" + i])])),
      building("m", "AssemblerMk1", [0, 1, 0], { recipe: "Recipe_IronPlateReinforced", clock: 2, ends: [end("Input0"), end("Input1"), end("Output0")] }),
    ]);
  it("have the fast belt for the item that needs it", () => {
    const items = (marks: [number, number]) => pieceOf(assembler(marks)).ports.filter((p) => !p.out).map((p) => p.items[0].key); // prettier-ignore
    expect(items([1, 2])).toEqual(["Desc_IronPlate", "Desc_IronScrew"]);
    expect(items([2, 1])).toEqual(["Desc_IronScrew", "Desc_IronPlate"]);
  });
});

describe("upgraded", () => {
  it("changes only what is too slow", () => {
    const pipe = (id: string, type: string) => building(id, type, [0, 2, 0]),
      old = blueprint([...plates, building("lift", "ConveyorLiftMk1", [0, 2, 0]), pipe("p", "Pipeline"), pipe("q", "Pipeline_NoIndicator"), pipe("r", "PipelineMK2")]),
      { buildings } = upgraded(old, new Map([["in", 4], ["on", 1], ["lift", 3], ["p", 2], ["q", 2], ["r", 1]])), // prettier-ignore
      types = Object.fromEntries(buildings.filter((b, i) => b !== old.buildings[i]).map((b) => [b.id, b.type]));
    expect(types).toEqual({ in: "ConveyorBeltMk4", lift: "ConveyorLiftMk3", p: "PipelineMK2", q: "PipelineMK2_NoIndicator" });
  });
});

describe("flowsOf", () => {
  it("adds what the machines behind a belt take", () => {
    expect(Object.fromEntries(flowsOf(blueprint(plates)))).toEqual({ in: 45, on: 15, a: 30, b: 15 });
  });
  it("knows which part is on which belt, if it knows what comes in", () => {
    const belt = (id: string, z: number, input: string) => line(id, "ConveyorBeltMk1", [-8, 2, z], [4, 0, 0], [end("ConveyorAny0"), end("ConveyorAny1", ["m", input])]),
      b = blueprint([
        belt("one", -2, "Input0"),
        belt("two", 2, "Input1"),
        building("m", "AssemblerMk1", [0, 1, 0], { recipe: "Recipe_IronPlateReinforced", ends: [end("Input0"), end("Input1")] }),
      ]),
      flows = flowsOf(b, (port) => (port.end[0] === "one" ? "Desc_IronScrew" : "Desc_IronPlate"));
    expect(Object.fromEntries(flows)).toEqual({ one: 60, two: 30 });
  });
  it("takes the first opening for the inputs, if a lane is open at both ends", () => {
    const after = line("after", "ConveyorBeltMk2", [5, 2, -3], [3, 0, 0], [end("ConveyorAny0", ["s2", "Output1"]), end("ConveyorAny1")]);
    expect(flowsOf(blueprint([...plates, after])).get("after")).toBe(0);
    expect(flowsOf(blueprint([...plates, after])).get("in")).toBe(45);
  });
  it("gives a number below 0 to a pipe that a player built from its end", () => {
    const pipe = (from: number, to: number, ends: End[]) => line("p", "Pipeline", [from, 2.75, -9], [to - from, 0, 0], ends),
      r = building("r", "OilRefinery", [0, 1, 0], { recipe: "Recipe_Plastic", ends: [end("PipeInputFactory", undefined, true)] });
    expect(flowsOf(blueprint([pipe(-8, -2, [end("PipelineConnection0", undefined, true), end("PipelineConnection1", ["r", "PipeInputFactory"], true)]), r])).get("p")).toBe(30);
    expect(flowsOf(blueprint([pipe(-2, -8, [end("PipelineConnection0", ["r", "PipeInputFactory"], true), end("PipelineConnection1", undefined, true)]), r])).get("p")).toBe(-30);
  });
});

describe("pieceOf", () => {
  it("finds an output pipe that ends in a junction at the side", () => {
    const b = blueprint([
        floor("f1", 0, 0.5, 0),
        building("r", "OilRefinery", [0, 1, 0], { recipe: "Recipe_Plastic", ends: [end("PipeOutputFactory", ["p", "PipelineConnection0"], true)] }),
        line("p", "Pipeline", [-1, 2.75, 0], [3, 0, 0], [end("PipelineConnection0", ["r", "PipeOutputFactory"], true), end("PipelineConnection1", ["j", "Connection0"], true)]),
        building("j", "PipelineJunction_Cross", [3, 2.75, 0], {
          ends: ["0", "1", "2", "3"].map((n) => end("Connection" + n, n === "0" ? ["p", "PipelineConnection1"] : undefined, true)),
        }),
      ]),
      ports = pieceOf(b).ports.filter((p) => p.pipe && p.out);
    expect(ports.map((p) => [p.at, p.items])).toEqual([[[4, 2.75, 0], [Item.of("Desc_HeavyOilResidue")]]]);
  });
});

describe("drawCopy", () => {
  const upper = [
    ...plates,
    floor("up", -4, 11.5, 0),
    building("hole", "FoundationPassthrough_Lift", [-4, 11.5, 0], { length: 1 }),
    building("l1", "ConveyorLiftMk1", [-4, 2, 0], { top: [0, 9.5, 0], holes: [undefined, "hole"] }),
    building("l2", "ConveyorLiftMk1", [-4, 11.5, 0], { top: [0, 1.5, 0], holes: ["hole"] }),
  ];
  it("finds the upper floor", () => {
    expect(upperFloor(blueprint(plates))).toBeUndefined();
    expect(upperFloor(blueprint(upper))).toBe(12);
  });
  it("draws the two lifts at a floor hole as one, which gets longer when the floors move apart", () => {
    const model = new Model(undefined as unknown as HTMLElement),
      { lower: low, upper: up } = drawCopy(model, model.root, blueprint(upper.filter((b) => !b.type.startsWith("Constructor"))), {
        nameOf: (b) => (b.type.includes("Passthrough") ? "hole" : undefined),
      });
    expect(model.lifts.map(({ bottom, to, down }) => ({ bottom, to, down }))).toEqual([{ bottom: 1.9, to: 11.9, down: false }]);
    // The heads go with their floors: one at 2 m and one at 13 m.
    const heights = (floor: THREE.Object3D) => new THREE.Box3().setFromObject(floor);
    expect(heights(low).max.y).toBeCloseTo(3);
    expect(heights(up).max.y).toBeCloseTo(14);
    expect(model.parts.filter(([name]) => name === "hole").map(([, group]) => group)).toEqual([up]);
  });
  it("draws the power lines, and one between the floors gets longer when they move apart", () => {
    const model = new Model(undefined as unknown as HTMLElement),
      pole = (id: string, y: number) => building(id, "PowerPoleMk1", [0, y, 4]),
      line = (id: string, a: string, b: string, at: Vec3) => building(id, "PowerLine", at, { wire: [a, b], line: [[0, a === "p1" ? 8 : 19, 4], at] }),
      list = [floor("low", 0, 0.5, 0), floor("up", 0, 11.5, 0), pole("p1", 1), pole("p2", 12), line("w1", "p1", "p2", [0, 19, 4])],
      { whole, lower: low, upper: up } = drawCopy(model, model.root, blueprint(list)),
      wire = whole.children.find((o) => o instanceof THREE.Mesh) as THREE.Mesh,
      top = () => new THREE.Box3().setFromBufferAttribute(wire.geometry.attributes.position as THREE.BufferAttribute);
    expect([low, up].every((g) => g.children.length)).toBe(true);
    const before = top();
    model.pose(0, 10);
    expect(top().max.y - before.max.y).toBeCloseTo(10);
    expect(top().min.y).toBeCloseTo(before.min.y);
    model.pose(0, 0);
    expect(top().max.y).toBeCloseTo(before.max.y);
  });
  it("gives each belt the style of the page", () => {
    const model = new Model(undefined as unknown as HTMLElement);
    drawCopy(model, model.root, blueprint(plates), { style: () => ({ mark: 5 }) });
    expect(new Set(model.parts.map(([name]) => name))).toEqual(new Set(["mk5"]));
    expect(model.items).toEqual([]);
  });
});
