import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { Parser } from "@etothepii/satisfactory-file-parser";
import { BlueprintError } from "../src/blueprint/index.js";
import { kindOf, type FactoryData, type BuildingData } from "../src/factory/index.js";
import { curve } from "../src/factory/spline.js";
import { readBlueprint } from "../src/blueprint/read.js";
import { iconOf } from "../src/factory/icons.js";
import { canWrite, writeBlueprint } from "../src/blueprint/write.js";
import { roundedSpline } from "../src/factory/spline.js";
import { usualPaint } from "../src/factory/saved.js";
import { Belt, Building, Factory } from "../src/factory/index.js";
import { Item } from "../src/plan/index.js";
import { connectorsOf } from "../src/factory/connectors.js";
import type { Vec3 } from "../src/model/index.js";

const file = (name: string) => {
  const b = fs.readFileSync(path.join(import.meta.dirname, "fixtures", name));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
};
const open = (name: string) => readBlueprint(name, file(name + ".sbp"), file(name + ".sbpcfg"));
/** What the parser of the file format finds, without how the bytes are packed. */
const parse = (sbp: ArrayBuffer, sbpcfg: ArrayBuffer) => {
  const { header, config, objects } = Parser.ParseBlueprintFiles("x", sbp, sbpcfg);
  return { header, config, objects: Object.fromEntries(objects.map((o) => [o.instanceName, o])) };
};
const again = (b: FactoryData) => {
  const { sbp, sbpcfg } = writeBlueprint(b);
  return readBlueprint(b.name, sbp.buffer, sbpcfg.buffer);
};

const building = (id: string, type: string, more: Partial<BuildingData> = {}): BuildingData => ({
  id,
  type,
  position: [0, 1, 0],
  rotation: [0, 0, 0, 1],
  scale: [1, 1, 1],
  ...more,
});
const blueprint = (...buildings: BuildingData[]): FactoryData => ({
  name: "Test",
  description: "A test.",
  color: "#6db0ff",
  designer: [4, 4, 4],
  cost: [],
  buildings,
  gameBuild: 0,
});

describe("writeBlueprint", () => {
  it.each(["container-and-belts", "two-foundations-1-2", "mod-circuitry"])("keeps all that the game saved in %s", (name) => {
    const { sbp, sbpcfg } = writeBlueprint(open(name), file(name + ".sbp")),
      [now, before] = [parse(sbp.buffer, sbpcfg.buffer), parse(file(name + ".sbp"), file(name + ".sbpcfg"))];
    expect(now.objects).toEqual(before.objects);
    expect(now.header).toEqual(before.header);
    expect(now.config.description).toBe(before.config.description);
    expect(now.config.iconID).toBe(before.config.iconID);
    for (const k of ["r", "g", "b"] as const) expect(now.config.color[k]).toBeCloseTo(before.config.color[k], 2);
  });

  it("makes the same belts, connections and cost as the game, also without the file", () => {
    const before = open("container-and-belts"),
      now = again(before),
      // The game's own ids stay only with the file.
      ids = new Map(before.buildings.map((b, i) => [now.buildings[i].id, b.id])),
      ends = (b: FactoryData) => b.buildings.map((q) => q.ends?.map(({ name, to }) => [name, to && [ids.get(to[0]) ?? to[0], to[1]]]).sort());
    expect(ends(now)).toEqual(ends(before));
    expect(now.buildings.map((b) => b.type)).toEqual(before.buildings.map((b) => b.type));
    now.buildings.forEach((b, i) => {
      b.position.forEach((v, k) => expect(v).toBeCloseTo(before.buildings[i].position[k], 3));
      b.path?.flat().forEach((v, k) => expect(v).toBeCloseTo(before.buildings[i].path!.flat()[k], 3));
    });
    expect(now.cost).toEqual(before.cost);
  });

  it("counts the cost of parts by their length, because the game gives that back", () => {
    const costOf = (type: string, more: Partial<BuildingData>) => again(blueprint(building("a", type, more))).cost,
      beam = (length: number) => costOf("Beam_Painted", { length })[0][1];
    // 9 m and 12.08 m are from the saves of a player.
    expect([1, 4, 5, 8, 9, 12.08, 15, 23].map(beam)).toEqual([1, 1, 2, 2, 3, 3, 4, 6]);
    expect(costOf("Elevator", { length: 18 })).toEqual(expect.arrayContaining([["Desc_SteelPlate", 5], ["Desc_Silica", 5]])); // prettier-ignore
    expect(costOf("Ladder", { length: 16 })).toEqual([["Desc_IronRod", 16]]);
    // prettier-ignore
    expect(costOf("PipeHyper", { path: [[0, 0, 0], [16, 0, 0]] })).toEqual([["Desc_CopperSheet", 4], ["Desc_SteelPipe", 4]]);
  });

  it("knows what each building costs, because a part without a cost is free", () => {
    const { buildings } = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../src/factory/data/saved.json"), "utf8")) as {
      buildings: Record<string, { cost?: unknown[] }>;
    };
    // The game adds these by itself, with a switch, a station and a sign.
    expect(Object.keys(buildings).filter((type) => !buildings[type].cost?.length)).toEqual(["RailroadSwitchControl", "RailroadTrackIntegrated", "SignPole_Portrait"]);
  });

  it("joins the two lifts at a floor hole, as the game does", () => {
    // The start of a lift can be its top, so here the items go down.
    const hole = building("hole", "FoundationPassthrough_Lift", { position: [2, 11.5, 2], length: 1 }),
      above = building("above", "ConveyorLiftMk1", { position: [2, 13, 2], top: [0, -1.5, 0], holes: [undefined, "hole"] }),
      below = building("below", "ConveyorLiftMk1", {
        position: [2, 11.5, 2],
        top: [0, -9.5, 0],
        holes: ["hole"],
        ends: [{ name: "ConveyorAny0", pipe: false, to: ["above", "ConveyorAny1"] }],
      }),
      { sbp, sbpcfg } = writeBlueprint(blueprint(hole, above, below)),
      saved = Object.values(parse(sbp.buffer, sbpcfg.buffer).objects).find((o) => o.typePath.includes("Passthrough"))!,
      lift = (side: string) => (saved.properties[`m${side}SnappedConnection`] as unknown as { value: { pathName: string } }).value.pathName,
      { buildings } = readBlueprint("Test", sbp.buffer),
      [h, a, b] = buildings.map((q) => q.id);
    expect(buildings.map((q) => q.holes)).toEqual([undefined, [undefined, h], [h, undefined]]);
    expect([lift("Top"), lift("Bottom")]).toEqual([`${a}.ConveyorAny1`, `${b}.ConveyorAny0`]);
    expect(() => writeBlueprint(blueprint(above))).toThrow(BlueprintError);
    expect(() => writeBlueprint(blueprint(hole, above, { ...above, id: "another" }))).toThrow(BlueprintError);
  });

  it("writes a Personnel Elevator with its floor stops and their power, as in a save", () => {
    const elevator = building("elevator", "Elevator", {
        position: [4, 0, 4],
        length: 24,
        stops: [
          { id: "ground", name: "Ground", icon: 342 },
          { id: "top", name: "Hypertube" },
        ],
      }),
      ground = building("ground", "ElevatorFloorStop", { position: [4, 0, 4] }),
      top = building("top", "ElevatorFloorStop", { position: [4, 20, 4], rotation: [0, Math.SQRT1_2, 0, Math.SQRT1_2] }),
      pole = building("pole", "PowerPoleMk1", { position: [-4, 20, 0] }),
      wire = building("wire", "PowerLine", { wire: ["pole", "top"] }),
      { sbp, sbpcfg } = writeBlueprint(blueprint(elevator, ground, top, pole, wire)),
      { objects } = parse(sbp.buffer, sbpcfg.buffer),
      { buildings } = readBlueprint("Test", sbp.buffer),
      [e, g, t, p, w] = buildings,
      inside = (id: string) => (objects[id].properties.mHiddenConnections as unknown as { values: { pathName: string }[] }).values.map((v) => v.pathName);
    expect(e).toMatchObject({
      length: 24,
      stops: [
        { id: g.id, name: "Ground", icon: 342 },
        { id: t.id, name: "Hypertube" },
      ],
    });
    // The name of the part ends with a space in the game.
    expect(inside(`${e.id}.PowerConnection `)).toEqual([`${g.id}.PowerInput`, `${t.id}.PowerInput`]);
    for (const stop of [g, t]) expect(inside(`${stop.id}.PowerInput`)).toEqual([`${e.id}.PowerConnection `]);
    expect(w.wire).toEqual([p.id, t.id]);
    expect(() => writeBlueprint(blueprint(elevator))).toThrow(BlueprintError);
  });

  it("moves, adds and removes buildings of a file", () => {
    const b = open("two-foundations-1-2"),
      [first] = b.buildings;
    first.position = [8, 0.5, 8];
    b.buildings = [first, building("new", "ConstructorMk1", { recipe: "Recipe_IronPlate" })];
    const { sbp } = writeBlueprint(b, file("two-foundations-1-2.sbp")),
      now = readBlueprint("x", sbp.buffer);
    expect(now.buildings).toHaveLength(2);
    expect(now.buildings[0]).toMatchObject({ id: first.id, position: [8, 0.5, 8] });
    expect(now.buildings[1]).toMatchObject({ type: "ConstructorMk1", recipe: "Recipe_IronPlate" });
    expect(now.gameBuild).toBe(b.gameBuild);
  });

  it("changes a recipe, a speed and a belt in a file, and keeps the rest", () => {
    const made = writeBlueprint(
        blueprint(
          building("machine", "ConstructorMk1", { recipe: "Recipe_IronPlate", paint: "Concrete" }),
          building("belt", "ConveyorBeltMk1", {
            position: [0, 2, 3],
            path: [
              [0, 0, 0],
              [0, 0, 4],
            ],
            ends: [{ name: "ConveyorAny0", pipe: false, to: ["machine", "Output0"] }],
          }),
          building("pole", "PowerPoleMk1", { position: [6, 1, 0] }),
          building("wire", "PowerLine", { wire: ["pole", "machine"] }),
        ),
      ).sbp.buffer,
      b = readBlueprint("Test", made),
      [machine, belt] = b.buildings;
    Object.assign(machine, { recipe: "Recipe_Wire", clock: 0.5 });
    belt.type = "ConveyorBeltMk3";
    const { sbp, sbpcfg } = writeBlueprint(b, made),
      now = readBlueprint("Test", sbp.buffer),
      [machine2, belt2, pole2, wire2] = now.buildings;
    expect(machine2).toMatchObject({ id: machine.id, recipe: "Recipe_Wire", clock: 0.5, paint: "Concrete" });
    expect(belt2).toMatchObject({ type: "ConveyorBeltMk3", path: belt.path });
    expect(belt2.id).toContain("Mk3");
    expect(machine2.ends!.find((e) => e.to)!.to).toEqual([belt2.id, "ConveyorAny0"]);
    expect(wire2.wire).toEqual([pole2.id, machine2.id]);
    const { objects } = parse(sbp.buffer, sbpcfg.buffer);
    expect(JSON.stringify(objects)).not.toMatch(/ConveyorBeltMk1|Desc_IronPlate/);
  });

  it("writes a machine with its recipe, clock speed, belt, lift and wire", () => {
    const now = again(
      blueprint(
        building("machine", "ConstructorMk1", { recipe: "Recipe_IronPlate", clock: 1.6, boost: 2 }),
        building("belt", "ConveyorBeltMk2", {
          position: [0, 2, 3],
          path: [
            [0, 0, 0],
            [0, 0, 4],
          ],
          ends: [
            { name: "ConveyorAny0", pipe: false, to: ["machine", "Output0"] },
            { name: "ConveyorAny1", pipe: false, to: ["lift", "ConveyorAny0"] },
          ],
        }),
        building("lift", "ConveyorLiftMk2", { position: [0, 2, 7], rotation: [0, Math.SQRT1_2, 0, Math.SQRT1_2], top: [0, 6, 0], topTurn: [0, 1, 0, 0] }),
        building("pole", "PowerPoleMk1", { position: [6, 1, 0] }),
        building("wire", "PowerLine", { wire: ["pole", "machine"] }),
      ),
    );
    const [machine, belt, lift, pole, wire] = now.buildings;
    expect(machine).toMatchObject({ recipe: "Recipe_IronPlate", clock: 1.6000000238418579, boost: 2 });
    expect(machine.ends!.find((e) => e.name === "Output0")!.to).toEqual([belt.id, "ConveyorAny0"]);
    expect(lift.ends!.find((e) => e.name === "ConveyorAny0")!.to).toEqual([belt.id, "ConveyorAny1"]);
    expect(lift.top).toEqual([0, 6, 0]);
    expect(lift.topTurn!.map(Math.abs)).toEqual([0, 1, 0, 0]);
    expect(wire.wire).toEqual([pole.id, machine.id]);
    // Two shards for 160%, and one Somersloop.
    expect(now.cost).toEqual(expect.arrayContaining([["Desc_CrystalShard", 2], ["Desc_WAT1", 1]])); // prettier-ignore
    expect(now).toMatchObject({ description: "A test.", color: "#6db0ff", designer: [4, 4, 4] });
  });

  it("writes a hypertube on two supports", () => {
    const path: BuildingData["path"] = [
        [0, 0, 0],
        [24, 0, 0],
      ],
      now = again(
        blueprint(
          building("one", "PipeHyperSupport", { position: [4, 4.5, 4], length: 1.75 }),
          building("two", "PipeHyperSupport", { position: [28, 4.5, 4], length: 1.75 }),
          building("tube", "PipeHyper", { position: [4, 6.25, 4], path }),
        ),
      );
    expect(now.buildings.map((b) => b.type)).toEqual(["PipeHyperSupport", "PipeHyperSupport", "PipeHyper"]);
    expect(now.buildings[0]).toMatchObject({ position: [4, 4.5, 4], length: 1.75, paint: "Slot17" });
    expect(now.buildings[2].path).toEqual(path);
  });

  it("gives each slot of a machine its item, and room for a fluid", () => {
    const { sbp, sbpcfg } = writeBlueprint(blueprint(building("r", "OilRefinery", { recipe: "Recipe_Plastic" }))),
      { objects } = parse(sbp.buffer, sbpcfg.buffer),
      inventory = Object.entries(objects).find(([name]) => name.endsWith(".OutputInventory"))![1].properties as unknown as Record<string, { values: unknown[] }>;
    expect(inventory.mArbitrarySlotSizes.values).toEqual([0, 50000, 0]);
    expect((inventory.mAllowedItemDescriptors.values as { pathName: string }[]).map((v) => v.pathName.split(".")[1])).toEqual([
      "Desc_Plastic_C",
      "Desc_HeavyOilResidue_C",
      "FGItemDescriptor",
    ]);
  });

  it("says what it can't write", () => {
    const to = (id: string, name: string): BuildingData["ends"] => [{ name: "ConveyorAny0", pipe: false, to: [id, name] }],
      path: BuildingData["path"] = [
        [0, 0, 0],
        [0, 0, 4],
      ],
      machine = building("m", "ConstructorMk1");
    expect(canWrite("ConstructorMk1")).toBe(true);
    expect(canWrite("NoSuchBuilding")).toBe(false);
    for (const [bad, why] of [
      [[building("a", "NoSuchBuilding")], /can't write/],
      [[machine, machine], /same id/],
      [[machine, building("b", "ConveyorBeltMk1", { path, ends: to("m", "Output9") })], /no connection/],
      [[machine, building("b", "ConveyorBeltMk1", { path, ends: to("m", "Output0") }), building("c", "ConveyorBeltMk1", { path, ends: to("m", "Output0") })], /same end/],
    ] as [BuildingData[], RegExp][]) {
      expect(() => writeBlueprint(blueprint(...bad))).toThrow(BlueprintError);
      expect(() => writeBlueprint(blueprint(...bad))).toThrow(why);
    }
  });
});

describe("connectorsOf", () => {
  it("has the measured places", () => {
    expect(connectorsOf("ConstructorMk1")).toEqual(
      expect.arrayContaining([
        { name: "Input0", pipe: false, at: [0, 1, -3], way: [0, 0, -1] },
        { name: "Output0", pipe: false, at: [0, 1, 3], way: [0, 0, 1] },
      ]),
    );
    expect(connectorsOf("OilRefinery").filter((c) => c.pipe)).toHaveLength(2);
    expect(connectorsOf("NoSuchBuilding")).toEqual([]);
  });
});

describe("roundedSpline", () => {
  it("makes a corner that is a quarter of a circle", () => {
    const spline = roundedSpline([
        [0, 0, 0],
        [5, 0, 0],
        [5, 0, 6],
      ]),
      points = curve(spline);
    expect(spline.map((p) => p.at)).toEqual([[0, 0, 0], [3, 0, 0], [5, 0, 2], [5, 0, 6]]); // prettier-ignore
    for (const [x, , z] of points) if (x > 3 && z < 2) expect(Math.hypot(x - 3, z - 2)).toBeCloseTo(2, 1);
  });
  it("starts and ends in a corner if there is no room before it", () => {
    expect(roundedSpline([[0, 0, 0], [2, 0, 0], [2, 0, 2]])).toHaveLength(2); // prettier-ignore
  });
});

it("makes a belt from its corners, with the length of its curve", () => {
  const belt = new Belt([[1, 1, 1], [9, 1, 1], [9, 1, 9]]); // prettier-ignore
  expect(belt.position).toEqual([1, 1, 1]);
  expect(belt.path.at(-1)).toEqual([8, 0, 8]);
  const length = belt.path.reduce((sum, p, i, all) => sum + (i ? Math.hypot(...p.map((v, k) => v - all[i - 1][k])) : 0), 0);
  expect(length).toBeCloseTo(12 + Math.PI, 1);
});

it("counts the round corners in the cost, also if the path has only the points of the curve", () => {
  const corners: Vec3[] = [[0, 1, 0], [6, 1, 0], [6, 1, 6], [12, 1, 6], [12, 1, 12]]; // prettier-ignore
  const belt = new Belt(corners),
    costOf = (b: BuildingData) => Factory.readBlueprint("Belt", new Factory({ buildings: [b] }).writeBlueprint().sbp.buffer).cost;
  // 24 m of straight lines are 21.4 m with their three corners, but only 20.5 m if a corner counts as a straight line.
  expect(costOf({ ...belt, path: belt.spline!.map((p) => p.at) })).toEqual(costOf(belt));
});

describe("an icon", () => {
  it("has the number of the game for an item", () => {
    expect(iconOf("Desc_IronPlate")).toBeGreaterThan(0);
    expect(Item.of("Desc_IronPlate").icon).toBe(iconOf("Desc_IronPlate"));
    expect(iconOf("NoSuchItem")).toBeUndefined();
    const { sbp, sbpcfg } = writeBlueprint({ ...blueprint(building("m", "ConstructorMk1")), icon: iconOf("Desc_IronPlate") });
    expect(readBlueprint("x", sbp.buffer, sbpcfg.buffer).icon).toBe(iconOf("Desc_IronPlate"));
  });

  it("writes pillars, catwalks, lights and signs", () => {
    const types = [
      "PillarMiddle",
      "PillarBase",
      "Pillar_Small_Metal",
      "Ramp_Concrete_8x2",
      "CatwalkRamp",
      "Railing_01",
      "StreetLight",
      "FloodlightWall",
      "StandaloneWidgetSign_Large",
    ];
    expect(types.filter((t) => !canWrite(t))).toEqual([]);
    const now = again(blueprint(...types.map((t, i) => building(t, t, { position: [i, 1, 0] }))));
    expect(now.buildings.map((b) => b.type)).toEqual(types);
    expect(types.filter((t) => kindOf(t).unknown)).toEqual([]);
  });

  it("knows the icons of buildings too", () => {
    expect(new Building("StreetLight").icon).toBe(iconOf("Build_StreetLight"));
    expect(iconOf("Build_StreetLight")).toBeGreaterThan(0);
    // The numbers 61 to 64 were the walkways once. Now the game shows other things there.
    expect(["Straight", "Cross", "T", "Ramp", "Trun"].map((t) => iconOf("Build_Walkway" + t))).toEqual([379, 380, 381, 382, 790]);
    expect(iconOf("Build_StreetLight")).not.toBe(iconOf("Build_PillarMiddle"));
  });

  it("gives each building the paint that the game gives it", () => {
    const paints = {
      Foundation_8x1_01: "Slot16",
      FoundationPassthrough_Lift: "Slot0",
      Foundation_Concrete_8x4: "Concrete",
      Concrete_Barrier_01: "Slot0",
      Wall_Concrete_8x4: "Concrete",
      PipelineMK2: "Slot17",
      PipeHyper: "Slot0",
      Beam_Painted: "Slot0",
    };
    expect(Object.fromEntries(Object.keys(paints).map((t) => [t, usualPaint(t)]))).toEqual(paints);
    expect(new Building("Foundation_8x1_01").usualPaint).toBe("Slot16");
    const [floor, chosen] = again(blueprint(building("a", "Foundation_8x1_01"), building("b", "Foundation_8x1_01", { position: [8, 1, 0], paint: "Concrete" }))).buildings;
    expect([floor.paint, chosen.paint]).toEqual(["Slot16", "Concrete"]);
  });
});

describe("railways, stations and hypertubes", () => {
  const track = (id: string, x: number, more: Partial<BuildingData> = {}) => building(id, "RailroadTrack", { position: [x, 1, 0], path: [[0, 0, 0], [20, 0, 0]], ...more }); // prettier-ignore
  const objects = (...buildings: BuildingData[]) => {
      const { sbp, sbpcfg } = writeBlueprint(blueprint(...buildings));
      return Parser.ParseBlueprintFiles("x", sbp.buffer, sbpcfg.buffer).objects;
    },
    // What a property names, without the numbers of the buildings.
    refs = (p: unknown) => {
      const { value, values } = p as { value?: { pathName: string }; values?: { pathName: string }[] };
      return (values ?? [value!]).map((r) => r.pathName.replace(/.*Build_|_C_\d+/g, ""));
    };

  it("joins a track to more than one other track, with a switch", () => {
    const list = objects(
        track("a", 0, { ends: ["b", "c"].map((id) => ({ name: "TrackConnection1", pipe: false, to: [id, "TrackConnection0"] })) }),
        track("b", 20),
        track("c", 20),
        building("s", "RailroadSwitchControl", { position: [20, 1, 0], ends: [{ name: "ControlledConnection", pipe: false, to: ["a", "TrackConnection1"] }] }),
      ),
      joined = list.flatMap((o) => (o.properties.mConnectedComponents ? [refs(o.properties.mConnectedComponents)] : []));
    expect(joined).toEqual([["RailroadTrack.TrackConnection0", "RailroadTrack.TrackConnection0"], ["RailroadTrack.TrackConnection1"], ["RailroadTrack.TrackConnection1"]]);
    expect(refs(list.find((o) => o.properties.mControlledConnections)!.properties.mControlledConnections)).toEqual(["RailroadTrack.TrackConnection1"]);
  });

  it("writes the two tracks at a signal", () => {
    const signal = objects(
      track("a", 0, { ends: [{ name: "TrackConnection1", pipe: false, to: ["b", "TrackConnection0"] }] }),
      track("b", 20),
      building("s", "RailroadBlockSignal", {
        position: [20, 1, 0],
        ends: [
          { name: "GuardedConnection", pipe: false, to: ["a", "TrackConnection1"] },
          { name: "ObservedConnection", pipe: false, to: ["b", "TrackConnection0"] },
        ],
      }),
    ).find((o) => o.typePath.includes("Signal"))!;
    expect(refs(signal.properties.mGuardedConnections)).toEqual(["RailroadTrack.TrackConnection1"]);
    expect(refs(signal.properties.mObservedConnections)).toEqual(["RailroadTrack.TrackConnection0"]);
  });

  it("gives a platform its own track and the next platform", () => {
    const platform = (id: string, type: string, more: Partial<BuildingData> = {}, ends: BuildingData["ends"] = []) =>
        building(id, type, {
          ...more,
          ends: [...[0, 1].map((i) => ({ name: `PlatformConnection${i}`, pipe: false, to: [`${id} track`, `TrackConnection${i}`] as [string, string] })), ...ends],
        }),
      list = objects(
        platform("station", "TrainStation", {}, [{ name: "PlatformConnection0", pipe: false, to: ["freight", "PlatformConnection0"] }]),
        platform("freight", "TrainDockingStation", { reversed: true }),
        ...["station", "freight"].map((id) => ({ ...track(`${id} track`, 0), type: "RailroadTrackIntegrated" })),
      ),
      station = list.find((o) => o.typePath.includes("Build_TrainStation"))!,
      end = list.find((o) => o.instanceName === `${station.instanceName}.PlatformConnection0`)!;
    expect(refs(station.properties.mRailroadTrack)).toEqual(["RailroadTrackIntegrated"]);
    expect(refs(end.properties.mRailroadTrackConnection)).toEqual(["RailroadTrackIntegrated.TrackConnection0"]);
    expect(refs(end.properties.mConnectedTo)).toEqual(["TrainDockingStation.PlatformConnection0"]);
    expect(list.filter((o) => o.properties.mIsOrientationReversed)).toHaveLength(1);
  });

  it("writes the rules of a Smart Splitter", () => {
    const rules: BuildingData["rules"] = [
      { output: "Output1", rule: "any" },
      { output: "Output2", rule: "overflow" },
      { output: "Output3", rule: "item", item: "Desc_IronPlate" },
    ];
    expect(again(blueprint(building("s", "ConveyorAttachmentSplitterSmart", { rules }))).buildings[0].rules).toEqual(rules);
  });

  it("keeps the height of a ladder", () => {
    const { sbp, sbpcfg } = writeBlueprint(blueprint(building("l", "Ladder", { length: 16 }))),
      [ladder] = Object.values(parse(sbp.buffer, sbpcfg.buffer).objects).filter((o) => o.typePath.includes("Ladder"));
    expect(ladder.properties.mNumSegments).toMatchObject({ value: 8 });
    expect(ladder.properties.mHeight).toBeUndefined();
    expect(readBlueprint("l", sbp.buffer, sbpcfg.buffer).buildings[0].length).toBe(16);
  });

  it("does not give a new generator the clock speed of the measured one", () => {
    expect(again(blueprint(building("g", "GeneratorFuel"))).buildings[0].clock ?? 1).toBe(1);
  });

  it("knows a shape for each of them", () => {
    const types = [
      "PipeHyperStart",
      "HyperTubeJunction",
      "HypertubeTJunction",
      "IndustrialTank",
      "CentralStorage",
      "Mam",
      "Workshop",
      "ResourceSinkShop",
      "LargeFan",
      "Stair_Concrete_8x4",
    ];
    expect(types.filter((t) => !canWrite(t))).toEqual([]);
    expect(types.filter((t) => kindOf(t).unknown)).toEqual([]);
  });
});
