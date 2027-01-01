import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { Parser } from "@etothepii/satisfactory-file-parser";
import * as THREE from "three";
import { BlueprintError } from "../src/blueprint/index.js";
import { kindOf, type BuildingData } from "../src/factory/index.js";
import { chainPower } from "../src/factory/chain.js";
import { countBuildings, drawFactory } from "../src/factory/draw.js";
import { curve } from "../src/factory/spline.js";
import { readBlueprint } from "../src/blueprint/read.js";
import { Factory } from "../src/factory/index.js";
import { socket, wiring } from "../src/factory/power.js";
import { placed } from "../src/factory/building-data.js";
import { MATERIALS, box, ribbon, type Model, type Vec3 } from "../src/model/index.js";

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
      ["Desc_IronPlate", 49],
      ["Desc_IronRod", 18],
      ["Desc_Cement", 8],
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

  /** A file with a change that the game or a broken disk could make. */
  const changed = (name: string, change: (objects: ReturnType<typeof Parser.ParseBlueprintFiles>["objects"]) => void) => {
    const blueprint = Parser.ParseBlueprintFiles(name, file(name + ".sbp"), file(name + ".sbpcfg")),
      parts: Uint8Array[] = [];
    let head = new Uint8Array();
    change(blueprint.objects);
    Parser.WriteBlueprintFiles(
      blueprint,
      (header) => (head = header),
      (chunk) => parts.push(chunk),
    );
    return new Uint8Array(Buffer.concat([head, ...parts])).buffer;
  };

  it("reads belts without their last four bytes, as some files of game version 1.1 have them", () => {
    const short = changed("container-and-belts", (objects) => {
      for (const o of objects) if (o.typePath.includes("ConveyorBelt")) o.specialProperties = { type: "EmptySpecialProperties" };
    });
    expect(readBlueprint("x", short).buildings).toEqual(open("container-and-belts").buildings);
  });

  it("leaves out what a player can't build", () => {
    const node = changed("container-and-belts", (objects) => {
      objects.find((o) => o.typePath.includes("ConveyorPole"))!.typePath = "/Game/FactoryGame/Resource/BP_ResourceNode.BP_ResourceNode_C";
    });
    expect(readBlueprint("x", node).buildings).toHaveLength(9);
  });

  it("does not make room for a list that is longer than the file", () => {
    const wrong = changed("container-and-belts", (objects) => {
      // The length of the list in mSplineData comes after its name, its type and its size.
      const belt = objects.find((o) => "mSplineData" in o.properties)!;
      const { mSplineData } = belt.properties as Record<string, { values: unknown[] }>;
      const points = [...mSplineData.values];
      mSplineData.values = new Proxy(points, { get: (list, key) => (key === "length" ? 0x7fffffff : key === "forEach" ? points.forEach.bind(points) : Reflect.get(list, key)) });
    });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    onTestFinished(() => warn.mockRestore());
    const { buildings } = readBlueprint("x", wrong);
    // The parser keeps the wrong list as raw bytes, and tells it.
    expect(warn).toHaveBeenCalledOnce();
    expect(buildings).toHaveLength(10);
    expect(buildings.filter((b) => b.path)).toHaveLength(3);
  });

  it("shows the buildings of a mod as a guess", () => {
    const list = countBuildings(open("mod-circuitry"));
    expect(list).toHaveLength(5);
    expect(list.every((k) => k.guess && /^#[0-9a-f]{6}$/.test(k.color!))).toBe(true);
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
  const m = (id: string, clock?: number) =>
    ({ id, type: "ConstructorMk1", position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1], recipe: "Recipe_IronRod", clock }) as const;
  const b = { ...open("two-foundations-1-2"), buildings: [m("a"), m("b"), m("c", 0.5)] as never };
  expect(new Factory(b).analysis.machines.map(({ count, machine }) => [count, machine.clock ?? 1])).toEqual([
    [2, 1],
    [1, 0.5],
  ]);
});

it("gives a building that it does not know a name", () => {
  expect(kindOf("Something_New_Mk2")).toMatchObject({ layer: "other", guess: true });
});

describe("drawFactory", () => {
  // The space that some buildings take: its low corner and its high corner.
  const space = (...buildings: Partial<BuildingData>[]) => {
      const all = buildings.map((b, i) => ({ id: String(i), type: "", position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1], ...b }) as BuildingData),
        { size } = drawFactory({ root: new THREE.Group() } as unknown as Model, { buildings: all } as Parameters<typeof drawFactory>[1]);
      return [size.min, size.max].map((v) => v.toArray().map((n) => Math.round(n * 100) / 100 + 0));
    },
    half = Math.SQRT1_2;

  it("draws a beam along x, with its origin in the middle of its end", () => {
    expect(space({ type: "Beam_Painted", length: 15 })).toEqual([
      [0, -0.5, -0.5],
      [15, 0.5, 0.5],
    ]);
    // This is how the game saves a post that goes down from a floor.
    expect(space({ type: "Beam_Painted", length: 15, position: [0, 15, 0], rotation: [0, 0, -half, half] })).toEqual([
      [-0.5, 0, -0.5],
      [0.5, 15, 0.5],
    ]);
  });

  it("draws a wire between the two ends that the file has", () => {
    const [low, high] = space({
      type: "PowerLine",
      wire: ["a", "b"],
      line: [
        [0, 3, 0],
        [0, 9, 0],
      ],
    });
    expect([low[1], high[1]]).toEqual([3, 9]);
  });

  it("joins a wire to the back of a street light if the file has no ends", () => {
    const light = space({ type: "StreetLight" }),
      both = space({ type: "StreetLight", id: "a" }, { type: "PowerLine", wire: ["a", "b"], position: [0, 9.49, -20] });
    expect(light[1][2]).toBeGreaterThan(6);
    expect(both[0][2]).toBeCloseTo(-20, 0);
  });

  it("draws the heads of a lift up to what they join, and none in a floor hole", () => {
    const draw = (...buildings: Partial<BuildingData>[]) => {
        const plates: number[] = [],
          model = { root: new THREE.Group(), lift: (_: unknown, { bottom, top }: { bottom: number; top: number }) => plates.push(bottom, top), flow: () => {} },
          all = buildings.map((b, i) => ({ id: String(i), position: [0, 1, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1], ...b }) as BuildingData);
        return { plates, ...drawFactory(model as unknown as Model, { buildings: all } as Parameters<typeof drawFactory>[1]) };
      },
      // The mouth at the start is along +x, and the one at the end is along -z.
      lift: Partial<BuildingData> = { type: "ConveyorLiftMk1", top: [0, 8, 0], topTurn: [0, half, 0, half] },
      down = new THREE.Vector3(0, -1, 0),
      above = new THREE.Ray(new THREE.Vector3(2.2, 50, 0), down);
    const alone = draw(lift);
    expect([alone.size.min.y, alone.size.max.y, alone.plates]).toEqual([0, 10, [0, 8]]);
    expect(alone.size.max.x).toBeCloseTo(1.08);
    expect(alone.size.min.z).toBeCloseTo(-1.08);
    expect(alone.pick(above)).toBeUndefined();

    const hole = draw({ ...lift, holes: [undefined, "hole"] });
    expect([hole.size.max.y, hole.plates]).toEqual([2, [0, 8.5]]);

    // The side of the splitter is 2.5 m from the axis of the lift.
    const joined = draw({ ...lift, ends: [{ name: "ConveyorAny0", pipe: false, to: ["1", "Input1"] }] }, { type: "ConveyorAttachmentSplitter", position: [4.5, 1, 0] });
    expect(joined.pick(above)?.type).toBe("ConveyorLiftMk1");
  });

  it("puts a wall outlet and a wall light in front of the wall", () => {
    for (const type of ["PowerPoleWall", "FloodlightWall"]) expect(space({ type })[0][0]).toBeGreaterThanOrEqual(-0.11);
  });

  it("joins a wire to the machine at its connector, on the surface of its shape", () => {
    const at = (type: string, p: [number, number, number]) => {
      const root = new THREE.Group(),
        make = (b: Partial<BuildingData>) => ({ position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1], ...b }) as BuildingData,
        machine = make({ id: "m", type }),
        wire = make({ id: "w", type: "PowerLine", wire: ["m", "far"], position: [p[0], 40, p[2]] }),
        drawn = drawFactory({ root } as unknown as Model, { buildings: [machine, wire] } as Parameters<typeof drawFactory>[1]);
      root.updateMatrixWorld(true);
      // Straight down beside the wire, the first thing is the disc or the building.
      expect(drawn.pick(new THREE.Ray(new THREE.Vector3(p[0], 60, p[2]), new THREE.Vector3(0, -1, 0)))).toBeDefined();
      return wiring([machine, wire], new Map([["m", new THREE.Matrix4()]]))
        .ends.get(wire)![0]
        .toArray();
    };
    expect(at("SmelterMk1", [2.2, 4.8, -3.1])).toEqual([2.2, 4.8, -3.1]);
    expect(at("PowerPoleWallDouble_Mk2", [-9, 0, 0])).toEqual([-0.7, 0, 0]);
  });

  it("puts a connector that is away from the shape on a bracket", () => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 4)),
      connect = (...p: [number, number, number]) => {
        const joint = new THREE.Vector3(...p),
          o = socket(new THREE.Group().add(box), joint);
        return { joint: joint.toArray(), space: new THREE.Box3().setFromObject(new THREE.Group().add(o)) };
      },
      beside = connect(3, 4, 0),
      above = connect(1, 4, 1);
    expect(beside.joint).toEqual([3, 4, 0]);
    // The arm reaches the side of the box, and the post reaches its top.
    expect(beside.space.min.x).toBeCloseTo(2);
    expect(beside.space.min.y).toBeLessThan(2);
    expect(above.joint).toEqual([1, 4, 1]);
    expect(above.space.min.y).toBeCloseTo(2);
    // Nothing holds one that is far away, thus it goes to the surface.
    expect(connect(20, 0, 0).joint).toEqual([2, 0, 0]);
  });

  it("finds the power lines that go through a building", () => {
    const pole = (id: string, x: number): Partial<BuildingData> => ({ id, type: "PowerPoleMk1", position: [x, 0, 0] }),
      wire: Partial<BuildingData> = { id: "w", type: "PowerLine", wire: ["a", "b"], line: [[-12, 7, 0], [12, 7, 0]] }, // prettier-ignore
      crossed = (z: number) => {
        const buildings = [pole("a", -12), pole("b", 12), { id: "m", type: "ConstructorMk1", position: [0, 0, z] }, wire].map(
          (b) => ({ position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1], ...b }) as BuildingData,
        );
        return drawFactory({ root: new THREE.Group() } as unknown as Model, { buildings } as Parameters<typeof drawFactory>[1])
          .crossings()
          .map(({ wire, building }) => [wire.id, building.id]);
      };
    expect(crossed(0)).toEqual([["w", "m"]]);
    expect(crossed(8)).toEqual([]);
  });

  it("takes away the poles and joins the machines in one line", () => {
    const at = (id: string, type: string, x: number, z = 0): Partial<BuildingData> => ({ id, type, position: [x, 0, z] }),
      wire = (...w: [string, string]): Partial<BuildingData> => ({ id: w.join("-"), type: "PowerLine", wire: w }),
      chained = (list: Partial<BuildingData>[]) => {
        const all = list.map((b) => ({ position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1], ...b }) as BuildingData),
          { buildings } = chainPower({ name: "", description: "", designer: [4, 4, 4], cost: [], gameBuild: 0, buildings: all });
        return { types: buildings.map((b) => b.type), lines: buildings.flatMap((b) => (b.wire ? [b.wire.toSorted().join("-")] : [])) };
      },
      row = [at("c", "SmelterMk1", 24), at("a", "SmelterMk1", 8), at("b", "SmelterMk1", 16), at("p", "PowerPoleMk1", 0, 12), at("q", "PowerPoleMk1", 28, 12)],
      wires = [wire("p", "a"), wire("p", "b"), wire("p", "q"), wire("q", "c")],
      { types, lines } = chained([...row, ...wires]);
    expect(types).not.toContain("PowerPoleMk1");
    expect(lines.toSorted()).toEqual(["a-b", "b-c"]);
    // One machine keeps both of its connections free.
    expect(chained([at("a", "SmelterMk1", 8), at("p", "PowerPoleMk1", 0), wire("p", "a")])).toEqual({ types: ["SmelterMk1"], lines: [] });
    // Two circuits must not become one.
    const circuits = [...row, at("s", "PowerSwitch", 40), ...wires, wire("q", "s")];
    expect(chained(circuits).types).toHaveLength(circuits.length);
    // The line goes around a machine that is in the way, if it can.
    const around = [at("a", "ConstructorMk1", 0), at("b", "ConstructorMk1", 30), at("c", "ConstructorMk1", 15, 25), at("x", "OilRefinery", 15), at("p", "PowerPoleMk1", 15, 40)];
    expect(chained([...around, ...["a", "b", "c"].map((id) => wire("p", id))]).lines.toSorted()).toEqual(["a-c", "b-c"]);
    // A lift with moving items is no problem.
    const lift: BuildingData = { ...at("l", "ConveyorLiftMk1", 40), top: [0, 8, 0] };
    expect(chained([...row, ...wires, lift]).types).toContain("ConveyorLiftMk1");
  });

  it("puts the disc on the outside of a building, and not over an edge", () => {
    const top = new THREE.Group(),
      cube = (size: number, y: number) => {
        const o = new THREE.Mesh(new THREE.BoxGeometry(size, size, size));
        o.position.y = y;
        return o;
      };
    // A thin post goes into a large head, as in a power pole.
    top.add(cube(1, 0), cube(4, 1));
    const joint = new THREE.Vector3(9, 0.4, 0);
    socket(top, joint);
    expect(joint.x).toBeCloseTo(2);
    const corner = new THREE.Vector3(5, 2.95, 5);
    socket(top, corner);
    expect(Math.max(corner.x, corner.z)).toBeCloseTo(2);
    expect(Math.min(corner.x, corner.z)).toBeCloseTo(1.6);
    expect(corner.y).toBeCloseTo(2.6);
  });

  it("joins a wire to the building of a mod where the file says", () => {
    const b = { id: "m", type: "Something", position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] } as unknown as BuildingData,
      wire = { id: "w", type: "PowerLine", wire: ["m", "far"], position: [9, 9, 9], rotation: [0, 0, 0, 1], scale: [1, 1, 1], line: [[1, 2, 0], [9, 9, 9]] } as unknown as BuildingData; // prettier-ignore
    const { joints, ends } = wiring([b, wire]);
    expect(joints.get("m")).toEqual([new THREE.Vector3(1, 2, 0)]);
    expect(ends.get(wire)![0]).toBe(joints.get("m")![0]);
  });
});

it("finds a place that is relative to a building", () => {
  const p = placed({ position: [1, 2, 3], rotation: [0, Math.SQRT1_2, 0, Math.SQRT1_2] }, [1, 0, 0]);
  [1, 2, 2].forEach((v, i) => expect(p[i]).toBeCloseTo(v));
});

it("has a demo with power for each machine and lamp, and no power line goes through a building", () => {
  const b = fs.readFileSync(path.join(import.meta.dirname, "../demo/public/blueprints/Reinforced Iron Plates.sbp")),
    blueprint = readBlueprint("Demo", new Uint8Array(b).buffer),
    model = {
      root: new THREE.Group(),
      belt: (group: THREE.Object3D, points: Vec3[]) => ribbon(group, { points, material: MATERIALS.path }),
      lift: (group: THREE.Object3D, { bottom, top }: { bottom: number; top: number }) =>
        box(group, { size: [2, top - bottom, 2], at: [0, (top + bottom) / 2, 0], material: MATERIALS.path }),
      flow: () => {},
    },
    lines = blueprint.buildings.flatMap((q) => q.wire ?? []),
    count = (q: BuildingData) => lines.filter((id) => id === q.id).length;
  expect(drawFactory(model as unknown as Model, blueprint).crossings()).toEqual([]);
  // It needs no upgrade: one line for each machine, and up to seven for a pole.
  for (const q of blueprint.buildings) {
    if (kindOf(q.type).shape.is === "machine" || q.type === "StreetLight") expect(count(q)).toBe(1);
    if (q.type === "PowerPoleMk2") expect(count(q)).toBeLessThanOrEqual(7);
  }
});

it("has a demo where each lift is open to the belt that it joins", () => {
  const b = fs.readFileSync(path.join(import.meta.dirname, "../demo/public/blueprints/Reinforced Iron Plates.sbp")),
    { buildings } = readBlueprint("Demo", b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer),
    place = (q: BuildingData, p: readonly number[]) => new THREE.Vector3(...p).applyQuaternion(new THREE.Quaternion(...q.rotation)).add(new THREE.Vector3(...q.position)),
    // Each end of each belt, and the point next to it.
    belts = buildings.filter((q) => q.type.startsWith("ConveyorBelt")).flatMap((q) => [q.path!, [...q.path!].reverse()].map((p) => [place(q, p[0]), place(q, p[1])])),
    lifts = buildings.filter((q) => q.type.startsWith("ConveyorLift")),
    open = lifts.flatMap((q) =>
      [[0, 0, 0], q.top!].flatMap((at, i) => {
        if (q.holes?.[i]) return [];
        const way = new THREE.Vector3(1, 0, 0);
        if (i) way.applyQuaternion(new THREE.Quaternion(...(q.topTurn ?? [0, 0, 0, 1])));
        const start = place(q, at),
          [from, to] = belts.find(([p]) => p.distanceTo(start) < 0.2)!;
        return [
          to
            .clone()
            .sub(from)
            .normalize()
            .dot(way.applyQuaternion(new THREE.Quaternion(...q.rotation))),
        ];
      }),
    );
  expect(open).toHaveLength(4);
  for (const dot of open) expect(dot).toBeCloseTo(1, 1);
});
