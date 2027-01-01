import { describe, expect, it } from "vitest";
import type { FactoryData, BuildingData, End } from "../src/factory/index.js";
import type { Vec3 } from "../src/model/index.js";
import { Stack } from "../src/factory/index.js";
import { linesIn } from "../src/factory/clashes.js";
import { standing } from "./keys.js";
import { lanesOf } from "../src/production/lanes.js";
import { pieceOf } from "../src/production/openings.js";
import { turnLanes } from "../src/production/turned.js";

const end = (name: string, to?: [string, string]): End => ({ name, pipe: false, ...(to && { to }) }),
  building = (id: string, type: string, position: Vec3, more: Partial<BuildingData> = {}): BuildingData => ({
    id,
    type,
    position,
    rotation: [0, 0, 0, 1],
    scale: [1, 1, 1],
    ...more,
  }),
  belt = (id: string, position: Vec3, to: Vec3, ends: End[]) => building(id, "ConveyorBeltMk1", position, { path: [[0, 0, 0], to], ends }),
  /** A constructor with a splitter in its input lane, which goes from one side to the other. */
  plate = (type = "ConveyorAttachmentSplitter", long = 3): FactoryData => ({
    name: "x",
    description: "",
    designer: [1, 2, 2],
    cost: [],
    gameBuild: 0,
    buildings: [
      building("f1", "Foundation_8x1_01", [0, 0.5, -4]),
      building("f2", "Foundation_8x1_01", [0, 0.5, 4]),
      belt("in", [-4, 2, -6], [3, 0, 0], [end("ConveyorAny0"), end("ConveyorAny1", ["s", "Input1"])]),
      building("s", type, [0, 2, -6], { ends: [end("Input1"), end("Output1", ["on", "ConveyorAny0"]), end("Output2"), end("Output3")] }),
      belt("on", [1, 2, -6], [long, 0, 0], [end("ConveyorAny0"), end("ConveyorAny1")]),
      belt("a", [0, 2, -5], [0, 0, 2], [end("ConveyorAny0", ["s", "Output2"]), end("ConveyorAny1", ["c", "Input0"])]),
      building("c", "ConstructorMk1", [0, 1, 2], { recipe: "Recipe_IronPlate", ends: [end("Input0"), end("Output0")] }),
    ],
  }),
  input = (b: FactoryData) => pieceOf(b).ports.find((p) => !p.out)!;

describe("turnLanes", () => {
  const blueprint = plate(),
    piece = pieceOf(blueprint),
    lane = lanesOf(blueprint, piece.ports).find((l) => !l.port.out)!,
    back = turnLanes(blueprint, [lane]);

  it("is only for belts and usual splitters that go to the other side", () => {
    expect(lane.port.turns).toBe(true);
    expect(input(plate("ConveyorAttachmentSplitterSmart")).turns).toBeUndefined();
    expect(input(plate(undefined, 2)).turns).toBeUndefined();
    expect(piece.ports.find((p) => p.out)?.turns).toBeUndefined();
  });
  it("lets the items in at the other end, and changes nothing else", () => {
    const { at, items } = input(back);
    expect(at).toEqual([4, 2, -6]);
    expect(items).toEqual(lane.port.items);
    expect(pieceOf(back).net).toEqual(piece.net);
    const places = (b: FactoryData) => linesIn(b.buildings).belts.map((l) => l.map((p) => p.join()).sort().join(" ")).sort(); // prettier-ignore
    expect(places(back)).toEqual(places(blueprint));
    expect(back.buildings.find((b) => b.id === "a")!.ends![0].to).toEqual(["s", "Output3"]);
  });
  it("gives the same blueprint when it is done twice", () => {
    const again = turnLanes(back, [lane]),
      { rotation, ends } = again.buildings.find((b) => b.id === "s")!;
    expect(rotation.map(Math.abs)).toEqual([0, 0, 0, 1]);
    expect(ends).toEqual(blueprint.buildings.find((b) => b.id === "s")!.ends);
    expect(input(again).at).toEqual(input(blueprint).at);
  });
  it("puts only this opening of a row at the other end", () => {
    const row = (back?: string[]) => new Stack(standing(piece), { copies: 3, back }),
      [usual, other] = [row(), row([lane.port.id])];
    expect(other.gate(lane.port).at[0] - usual.gate(lane.port).at[0]).toBe(24);
    expect([0, 1, 2].map((i) => other.carries(lane.port, i))).toEqual([1, 2, 3]);
  });
});
