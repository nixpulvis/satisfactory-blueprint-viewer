import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { Item, Phase, type FactoryData, type BuildingData, type End } from "../src/factory/index.js";
import { readBlueprint } from "../src/blueprint/read.js";
import { piecePower, pieceShards } from "../src/production/piece.js";
import { RECIPES, extraction } from "../src/items/recipes.js";
import { pieceOf } from "../src/production/openings.js";
import { copiesOf, largest, maximize, solve, shortfalls, throughCap } from "../src/production/solve.js";

const file = (name: string) => {
  const b = fs.readFileSync(path.join(import.meta.dirname, "fixtures", name));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
};
const building = (id: string, type: string, x: number, more: Partial<BuildingData> = {}): BuildingData => ({
  id,
  type,
  position: [x, 0, 0],
  rotation: [0, 0, 0, 1],
  scale: [1, 1, 1],
  ...more,
});
const end = (name: string, to?: [string, string], pipe = false): End => ({ name, pipe, ...(to && { to }) });
const print = (...buildings: BuildingData[]): FactoryData => ({ name: "x", description: "", designer: [4, 4, 4], cost: [], buildings, gameBuild: 0 });
const belt = (id: string, x: number, from?: [string, string], to?: [string, string]) =>
  building(id, "ConveyorBeltMk1", x, { path: [[0, 0, 0], [4, 0, 0]], ends: [end("ConveyorAny0", from), end("ConveyorAny1", to)] }); // prettier-ignore

describe("pieceOf", () => {
  it("finds the two free ends of the belts in a file of the game", () => {
    const b = readBlueprint("x", file("container-and-belts.sbp")),
      belts = b.buildings.filter((q) => q.path),
      { ports } = pieceOf(b);
    expect(ports.map((p) => [p.out, p.items, p.most])).toEqual([
      [false, [], 60],
      [true, [], 60],
    ]);
    const first = belts.find((q) => !q.ends!.find((e) => e.name === "ConveyorAny0")!.to)!;
    expect(ports[0].at).toEqual(first.position);
  });

  it("follows a belt to the recipe of the machine", () => {
    const p = pieceOf(
      print(
        belt("in", 0, undefined, ["c", "Input0"]),
        building("c", "ConstructorMk1", 8, {
          recipe: "Recipe_IronPlate",
          clock: 0.5,
          ends: [end("Input0", ["in", "ConveyorAny1"]), end("Output0", ["out", "ConveyorAny0"])],
        }),
        belt("out", 12, ["c", "Output0"]),
      ),
    );
    expect(p.net).toEqual({ Desc_IronIngot: -15, Desc_IronPlate: 10 });
    expect(p.ports.map(({ out, items, at }) => [out, items, at])).toEqual([
      [false, [Item.of("Desc_IronIngot")], [0, 0, 0]],
      [true, [Item.of("Desc_IronPlate")], [16, 0, 0]],
    ]);
    expect(piecePower(p)).toBeCloseTo(4 * 0.5 ** 1.321929);
  });

  it("does not count what a blueprint uses itself, and finds machines without a belt", () => {
    const p = pieceOf(
      print(
        building("a", "ConstructorMk1", 0, { recipe: "Recipe_IronRod", ends: [end("Input0"), end("Output0", ["b", "ConveyorAny0"])] }),
        belt("b", 4, ["a", "Output0"], ["c", "Input0"]),
        building("c", "ConstructorMk1", 12, { recipe: "Recipe_Screw", clock: 1.5, ends: [end("Input0", ["b", "ConveyorAny1"]), end("Output0")] }),
      ),
    );
    expect(p.net).toEqual({ Desc_IronIngot: -15, Desc_IronScrew: 60 });
    expect(p.ports.map(({ out, items, bare }) => [out, items, bare])).toEqual([
      [false, [Item.of("Desc_IronIngot")], true],
      [true, [Item.of("Desc_IronScrew")], true],
    ]);
  });

  it("knows which way a pipe goes from the machine that it joins", () => {
    const pipe = (id: string, to: [string, string]) =>
        building(id, "PipelineMK2", 0, { path: [[0, 0, 0], [4, 0, 0]], ends: [end("PipelineConnection0", undefined, true), end("PipelineConnection1", to, true)] }), // prettier-ignore
      p = pieceOf(
        print(
          pipe("p", ["r", "PipeInputFactory"]),
          pipe("q", ["r", "PipeOutputFactory"]),
          building("r", "OilRefinery", 0, {
            recipe: "Recipe_Plastic",
            ends: [end("Output0"), end("Input0"), end("PipeInputFactory", ["p", "PipelineConnection1"], true), end("PipeOutputFactory", ["q", "PipelineConnection1"], true)],
          }),
        ),
      );
    expect(p.ports.map(({ out, items, most }) => [out, items, most])).toEqual([
      [false, [Item.of("Desc_LiquidOil")], 600],
      [true, [Item.of("Desc_HeavyOilResidue")], 600],
      [true, [Item.of("Desc_Plastic")], 1200],
    ]);
  });
});

describe("phases of the Space Elevator", () => {
  it("knows parts that a machine makes", () => {
    const made = new Set(Object.values(RECIPES).flatMap((r) => r.out.map(([i]) => Item.of(i))));
    expect(Phase.all.map((p) => p.needs.length)).toEqual([1, 3, 3, 4, 4]);
    for (const [item, count] of Phase.all.flatMap((p) => p.needs)) expect([made.has(item), item.isFluid, count > 0]).toEqual([true, false, true]);
  });
  it("takes as long as the slowest part", () => {
    const [plating, framework, wiring] = Phase.all[1].needs.map(([i]) => i);
    expect(Phase.all[0].minutesFor(new Map([[plating, 2]]))).toBe(25);
    expect(
      Phase.all[1].minutesFor(
        new Map([
          [plating, 10],
          [framework, 5],
          [wiring, 2.5],
        ]),
      ),
    ).toBe(200);
    expect(
      Phase.all[1].minutesFor(
        new Map([
          [plating, 10],
          [framework, 5],
        ]),
      ),
    ).toBe(Infinity);
    expect(
      Phase.all[1].minutesFor(
        new Map([
          [plating, 10],
          [framework, 5],
          [wiring, 0],
        ]),
      ),
    ).toBe(Infinity);
  });
});

describe("sinks", () => {
  const sink = pieceOf(print(belt("in", 0, undefined, ["s", "Input0"]), building("s", "ResourceSink", 8, { ends: [end("Input0", ["in", "ConveyorAny1"])] })));
  it("knows what an AWESOME Sink takes", () => {
    expect(Item.of("Desc_IronPlate").sinkPoints).toBe(6);
    for (const i of ["Desc_Water", "Desc_NuclearWaste", "Desc_CrystalShard"]) expect(Item.of(i).sinkPoints).toBe(0);
    expect(sink.ports.map(({ out, items, sink }) => [out, items, sink])).toEqual([[false, [], true]]);
    expect([piecePower(sink), piecePower(sink, 0)]).toEqual([30, 0]);
  });
  it("takes any item at the belts of a Space Elevator", () => {
    const p = pieceOf(print(belt("in", 0, undefined, ["s", "Input1"]), building("s", "SpaceElevator", 40, { ends: [end("Input1", ["in", "ConveyorAny1"])] })));
    expect([p.ports.map((q) => [q.out, q.items]), p.net, piecePower(p)]).toEqual([[[false, []]], {}, 0]);
  });
  it("finds the input of a sink without a belt", () => {
    const p = pieceOf(print(building("s", "ResourceSink", 0, { ends: [end("Input0")] })));
    expect(p.ports.map((q) => [q.out, q.sink])).toEqual([[false, true]]);
  });
  it("gets only what is left, and nothing that it does not take", () => {
    const stops = [
        { id: "a", piece: { net: { Desc_Silica: 50, Desc_Water: 20, Desc_AluminaSolution: 120 } }, output: { item: "Desc_AluminaSolution", rate: 120 } },
        { id: "b", piece: { net: { Desc_Silica: -10, Desc_AluminumIngot: 1 } }, limit: 2, output: { item: "Desc_AluminumIngot", rate: 2 } },
        { id: "s", piece: sink },
        { id: "t", piece: sink },
      ],
      link = (to: string, item: string) => ({ id: to + item, from: "a", to, item }),
      r = solve(stops, [link("s", "Desc_Silica"), link("t", "Desc_Silica"), link("b", "Desc_Silica"), link("s", "Desc_Water")]);
    expect(r.flows.bDesc_Silica).toBeCloseTo(20);
    expect([r.flows.sDesc_Silica, r.flows.tDesc_Silica]).toEqual([expect.closeTo(15), expect.closeTo(15)]);
    expect(r.spare.a).toEqual({ Desc_Water: expect.closeTo(20), Desc_AluminaSolution: expect.closeTo(120) });
    expect(r.runs.s).toBe(1);
  });
  it("can store parts without points, but no fluids", () => {
    const store = { ...sink, ports: sink.ports.map((q) => ({ ...q, stores: true })) },
      from = { id: "a", piece: { net: { Desc_NuclearWaste: 50, Desc_Water: 20 } }, limit: 1, output: { item: "Desc_NuclearWaste", rate: 50 } },
      flows = (piece: typeof sink) =>
        solve(
          [from, { id: "s", piece }],
          [
            { id: "waste", from: "a", to: "s", item: "Desc_NuclearWaste" },
            { id: "water", from: "a", to: "s", item: "Desc_Water" },
          ],
        ).flows;
    expect(flows(store)).toEqual({ waste: expect.closeTo(50) });
    expect(flows(sink)).toEqual({});
  });
});

describe("mines", () => {
  it("takes ore from a node", () => {
    const p = pieceOf(print(building("miner", "MinerMk2", 0, { item: "Desc_OreIron", purity: "pure", ends: [end("Output0")] })));
    expect(p.net).toEqual({ Desc_OreIron: 240 });
    expect(p.ports.map((q) => [q.out, q.items])).toEqual([[true, [Item.of("Desc_OreIron")]]]);
    expect(piecePower(p)).toBe(15);
  });

  it("takes a gas from a resource well, with the power and the Power Shards of the pressurizer alone", () => {
    const extractor = (id: string, purity: "impure" | "normal" | "pure") =>
        building(id, "FrackingExtractor", 0, { item: "Desc_NitrogenGas", purity, ends: [end("FGPipeConnectionFactory", undefined, true)] }),
      p = pieceOf(print(building("well", "FrackingSmasher", 0), extractor("a", "impure"), extractor("b", "normal"), extractor("c", "pure")));
    expect(p.net).toEqual({ Desc_NitrogenGas: 30 + 60 + 120 });
    expect(p.problems).toEqual([]);
    expect(piecePower(p)).toBe(150);
    // The numbers of the wiki.
    expect(piecePower(p, 0.5)).toBeCloseTo(60, 1);
    expect(piecePower(p, 2.5)).toBeCloseTo(503.66, 1);
    expect(pieceShards(p, 2.5)).toBe(3);
    expect(RECIPES[extraction("WaterPump", "Desc_Water", "pure")]).toBeUndefined();
  });
});

describe("solve", () => {
  const net = (recipe: string) => {
      const { time, in: i, out } = RECIPES[recipe];
      return { net: { ...Object.fromEntries(i.map(([q, n]) => [q, (-n * 60) / time])), ...Object.fromEntries(out.map(([q, n]) => [q, (n * 60) / time])) } };
    },
    link = (from: string, to: string, item: string) => ({ id: from + to, from, to, item }),
    stops = (more = {}, plate = {}) => [
      { id: "ingot", piece: net("Recipe_IngotIron") },
      { id: "plate", piece: net("Recipe_IronPlate"), ...plate },
      { id: "rod", piece: net("Recipe_IronRod") },
      { id: "screw", piece: net("Recipe_Screw") },
      { id: "rip", piece: net("Recipe_IronPlateReinforced"), ...more },
    ],
    links = [
      link("ingot", "plate", "Desc_IronIngot"),
      link("ingot", "rod", "Desc_IronIngot"),
      link("rod", "screw", "Desc_IronRod"),
      link("plate", "rip", "Desc_IronPlate"),
      link("screw", "rip", "Desc_IronScrew"),
    ];

  it("works out the machines for reinforced iron plates", () => {
    const s = solve(stops({ output: { item: "Desc_IronPlateReinforced", rate: 10 } }), links);
    for (const [id, n] of Object.entries({ ingot: 4, plate: 3, rod: 2, screw: 3, rip: 2 })) expect(s.runs[id]).toBeCloseTo(n);
    expect(s.needs.ingot.Desc_OreIron).toBeCloseTo(120);
    expect(s.reached.rip).toBeCloseTo(1);
  });

  it("makes less if there is a limit, and says how much", () => {
    const s = solve(stops({ output: { item: "Desc_IronPlateReinforced", rate: 10 } }, { limit: 1 }), links);
    expect(s.reached.rip).toBeCloseTo(1 / 3);
    expect(s.runs.plate).toBeCloseTo(1);
  });

  it("runs copies with a limit as fast as possible if there is no output", () => {
    const s = solve(stops({ limit: 4 }), links);
    expect(s.runs.rip).toBeCloseTo(4);
    expect(s.spare.rip.Desc_IronPlateReinforced).toBeCloseTo(20);
    expect(s.runs.ingot).toBeCloseTo(8);
  });

  it("shares a limited item between two outputs", () => {
    const s = solve(
      [
        { id: "ingots", piece: { net: { ingot: 60 } }, limit: 1 },
        { id: "rods", piece: { net: { ingot: -60, rod: 60 } }, output: { item: "rod", rate: 60 } },
        { id: "plates", piece: { net: { ingot: -60, plate: 40 } }, output: { item: "plate", rate: 40 } },
        { id: "alone", piece: { net: { cable: 30 } }, output: { item: "cable", rate: 30 } },
      ],
      [link("ingots", "rods", "ingot"), link("ingots", "plates", "ingot")],
    );
    expect(s.reached.rods).toBeCloseTo(0.5);
    expect(s.reached.plates).toBeCloseTo(0.5);
    expect(s.reached.alone).toBeCloseTo(1);
  });

  it("gives back water that goes around", () => {
    const s = solve(
      [
        { id: "a", piece: { net: { water: -200, bauxite: -200, solution: 240 } } },
        { id: "b", piece: { net: { solution: -240, scrap: 360, water: 120 } }, output: { item: "scrap", rate: 360 } },
        { id: "well", piece: { net: { water: 60 } } },
      ],
      [link("a", "b", "solution"), link("b", "a", "water"), link("well", "a", "water")],
    );
    expect(s.runs.a).toBeCloseTo(1);
    expect(s.flows.ba).toBeCloseTo(120);
    expect(s.runs.well).toBeCloseTo(80 / 60);
  });

  it("takes the rest from outside if the item is open", () => {
    const a = { id: "a", piece: { net: { water: -200, solution: 240 } }, open: ["water"] },
      b = { id: "b", piece: { net: { solution: -240, scrap: 360, water: 120 } }, output: { item: "scrap", rate: 720 } },
      s = solve([a, b], [link("a", "b", "solution"), link("b", "a", "water")]);
    expect(s.flows.ba).toBeCloseTo(240);
    expect(s.needs.a.water).toBeCloseTo(160);
  });

  it("takes what comes back before what is left over somewhere else", () => {
    const s = solve(
      [
        { id: "use", piece: { net: { water: -100, solution: 100 } } },
        { id: "end", piece: { net: { solution: -100, scrap: 100, water: 40 } }, output: { item: "scrap", rate: 100 } },
        { id: "side", piece: { net: { water: 200, fuel: 10 } }, output: { item: "fuel", rate: 10 } },
      ],
      [link("side", "use", "water"), link("use", "end", "solution"), { ...link("end", "use", "water"), first: true }],
    );
    expect(s.flows.enduse).toBeCloseTo(40);
    expect(s.flows.sideuse).toBeCloseTo(60);
  });

  it("rounds up to whole copies", () => {
    expect(copiesOf(8.333333)).toEqual({ copies: 9, speed: 8.333333 / 9 });
    expect(copiesOf(2.0000000001).copies).toBe(2);
    expect(copiesOf(0)).toEqual({ copies: 0, speed: 0 });
  });

  it("takes fewer copies if they may be faster, and uses all that there are", () => {
    expect(copiesOf(5, { clock: 2.5 })).toEqual({ copies: 2, speed: 2.5 });
    expect(copiesOf(3.72, { clock: 2 })).toEqual({ copies: 2, speed: 1.86 });
    expect(copiesOf(5, { clock: 2.5, have: 4 })).toEqual({ copies: 4, speed: 1.25 });
    expect(copiesOf(3, { clock: 2.5, have: 4 })).toEqual({ copies: 4, speed: 0.75 });
    expect(copiesOf(0, { have: 4 })).toEqual({ copies: 0, speed: 0 });
    expect(copiesOf(3, { clock: 0.5 })).toEqual({ copies: 6, speed: 0.5 });
    expect(copiesOf(0, { clock: 2 })).toEqual({ copies: 0, speed: 0 });
  });

  it("makes as much as the limits permit, after the other outputs", () => {
    const item = "Desc_IronPlateReinforced",
      output = { item, rate: 5, most: true },
      free = solve(stops({ output }), links);
    // Without a limit, there is no most.
    expect([free.most, free.runs.rip]).toEqual([{}, expect.closeTo(1)]);
    const held = solve(stops({ output }, { limit: 6 }), links);
    expect([held.most.rip, held.runs.rip, held.reached.rip]).toEqual([expect.closeTo(20), expect.closeTo(4), 1]);
    expect(solve(stops({ output, limit: 0 }), links).most.rip).toBeCloseTo(0);
    // Two ends share the plates: the one with a rate gets all of it, and two with most get the same.
    const two = (a: object, b: object) => {
      const { most, runs } = solve(
        [...stops({ output, ...a }, { limit: 6 }), { id: "other", piece: net("Recipe_IronPlateReinforced"), output, ...b }],
        [...links, link("plate", "other", "Desc_IronPlate"), link("screw", "other", "Desc_IronScrew")],
      );
      return [most.rip, most.other, runs.rip, runs.other].map((v) => v && +v.toFixed(6));
    };
    expect(two({}, {})).toEqual([10, 10, 2, 2]);
    expect(two({}, { output: { item, rate: 15 } })).toEqual([5, undefined, 1, 3]);
    expect(two({}, { limit: 1 })).toEqual([15, 5, 3, 1]);
  });

  it("grows an open end until a stop with a clock speed of its own is full", () => {
    const output = { item: "Desc_IronPlateReinforced", rate: 5, most: true },
      usual = solve(stops({ output }), links),
      of = (rip: object, plate: object) => {
        const { runs, grown } = solve(stops({ output, ...rip }, plate), links);
        return [+runs.rip.toFixed(6), +runs.plate.toFixed(6), grown];
      };
    expect(usual.runs.plate).toBeCloseTo(1.5);
    expect(of({}, { full: 2 })).toEqual([1.333333, 2, { rip: "plate" }]);
    // Two copies at 80% are already more than one, and they fill up.
    expect(of({}, { full: 0.8 })).toEqual([1.066667, 1.6, { rip: "plate" }]);
    expect(of({}, { full: 1.5 })).toEqual([1, 1.5, { rip: "plate" }]);
    // One copy is nearer to 105% than two, thus the plan gets a little smaller, and not twice as large.
    expect(of({}, { full: 1.4 })).toEqual([0.933333, 1.4, { rip: "plate" }]);
    // A rate of the person and a limit come first.
    expect(of({ output: { ...output, most: false } }, { full: 2 })).toEqual([1, 1.5, {}]);
    expect(of({ limit: 0.5 }, { full: 2 })).toEqual([0.5, 0.75, {}]);
    // The one that needs the most decides.
    expect(of({ full: 2 }, { full: 2 })).toEqual([2, 3, { rip: "rip" }]);
  });

  it("uses all of a limit, also if another stop could make the rest", () => {
    const output = { item: "Desc_IronPlateReinforced", rate: 5, most: true },
      of = (limit: number) => {
        const { runs, most, grown } = solve([...stops({ output }, { limit }), { id: "other", piece: net("Recipe_IronPlate") }], [...links, link("other", "rip", "Desc_IronPlate")]);
        return { ...runs, most, grown };
      },
      { plate, rip, most, grown } = of(6) as unknown as { plate: number; rip: number; most: object; grown: object };
    expect([plate, most, grown]).toEqual([expect.closeTo(6), {}, { rip: "plate" }]);
    expect(rip).toBeGreaterThanOrEqual(4 - 1e-6);
  });

  it("does not grow a stop for its byproduct if that leaves its product over", () => {
    const stop = (id: string, net: Record<string, number>, more: Partial<Stop> = {}): Stop => ({ id, piece: { net } as unknown as Piece, ...more }),
      stops = (stuck?: string[]) => [
        stop("refinery", { Desc_AluminumScrap: 60, Desc_Silica: 50 }, { stuck }),
        stop("quartz", { Desc_Silica: 10 }),
        stop("end", { Desc_AluminumScrap: -60, Desc_Silica: -100, Desc_AluminumIngot: 60 }, { output: { item: "Desc_AluminumIngot", rate: 60 } }),
      ],
      links = [link("refinery", "end", "Desc_AluminumScrap"), link("refinery", "end", "Desc_Silica"), link("quartz", "end", "Desc_Silica")],
      runs = (stuck?: string[]) => Object.values(solve(stops(stuck), links).runs).map((v) => +v.toFixed(4));
    // Without this, fewer copies are better.
    expect(runs()).toEqual([2, 0, 1]);
    expect(runs(["Desc_AluminumScrap", "Desc_Silica"])).toEqual([1, 5, 1]);
  });
  it("takes from the last connections only what the others can't bring", () => {
    const ore = { net: { Desc_OreIron: 60 } } as unknown as Piece,
      ends = (rate: number): Stop[] => [
        { id: "a", piece: ore, limit: 1 },
        { id: "b", piece: ore, limit: 1 },
        { id: "c", piece: ore },
        { id: "end", piece: { net: { Desc_OreIron: -30, Desc_IronIngot: 30 } } as unknown as Piece, output: { item: "Desc_IronIngot", rate } },
      ],
      links = ["a", "b", "c"].map((id) => link(id, "end", "Desc_OreIron")),
      [a, b, c] = links.map((l) => l.id),
      flows = (rate: number, last?: string[][], some = ends(rate)) => {
        const s = solve(some, links, [], [], last);
        return [a, b, c].map((id) => +s.flows[id].toFixed(4));
      };
    // The ones without a limit come after those with one, unless this says something else.
    expect(flows(90, [[a], [b]])).toEqual([0, 0, 90]);
    expect(flows(90, [[c], [a]])).toEqual([30, 60, 0]);
    expect(flows(150, [[c], [a]])).toEqual([60, 60, 30]);
    // An end without a size grows as before, and only then this counts.
    const free = ends(30).map((s) => (s.output ? { ...s, output: { ...s.output, most: true } } : s)),
      sum = (l: number[]) => l.reduce((x, y) => x + y, 0);
    expect(sum(flows(30, [[a]], free))).toBeCloseTo(sum(flows(30, undefined, free)));
  });
  it("names the limits that hold an output back, and what they would have to be", () => {
    const output = { item: "Desc_IronPlateReinforced", rate: 10 },
      short = (rip: object, plate: object) => {
        const all = stops({ output, ...rip }, plate);
        return shortfalls(all, links, solve(all, links)).map(({ id, by }) => [id, ...by.map((b) => [b.id, +b.run.toFixed(6)])]);
      };
    expect(short({}, {})).toEqual([]);
    expect(short({ limit: 2 }, { limit: 4 })).toEqual([]);
    expect(short({}, { limit: 1 })).toEqual([["rip", ["plate", 3]]]);
    expect(short({ limit: 1 }, { limit: 0 })).toEqual([["rip", ["plate", 3], ["rip", 2]]]);
  });

  it("keeps to what some connections carry together", () => {
    const output = { item: "Desc_IronPlateReinforced", rate: 1, most: true },
      all = stops({ output }, {}),
      plates = links.find((l) => l.to === "rip" && l.item === "Desc_IronPlate")!,
      cap = (rate: number) => [{ id: "cap", rate, links: [plates.id] }],
      free = solve(all, links).flows[plates.id];
    // It uses all of it, also if that is more than what it needs without it.
    for (const rate of [free / 2, free * 7]) expect(solve(all, links, cap(rate)).flows[plates.id]).toBeCloseTo(rate, 4);
    const fixed = stops({ output: { item: "Desc_IronPlateReinforced", rate: 10 } }, {}),
      need = solve(fixed, links).flows[plates.id],
      low = solve(fixed, links, cap(need / 4));
    expect(low.reached.rip).toBeCloseTo(1 / 4);
    expect(shortfalls(fixed, links, low, cap(need / 4))).toEqual([{ id: "rip", by: [{ id: "cap", run: expect.closeTo(need, 4) }] }]);
    expect(shortfalls(fixed, links, solve(fixed, links, cap(need)), cap(need))).toEqual([]);
    // What goes through it two times counts twice.
    const twice = [{ id: "cap", rate: free, links: [plates.id, plates.id] }],
      half = solve(all, links, twice);
    expect(half.flows[plates.id]).toBeCloseTo(free / 2, 4);
    expect(throughCap(twice[0], half)).toBeCloseTo(free, 4);
  });

  it("keeps to what a stop takes from outside", () => {
    const all = [{ id: "a", piece: { net: { Desc_OreIron: -30, Desc_IronIngot: 30 } }, output: { item: "Desc_IronIngot", rate: 30, most: true } }],
      cap = [{ id: "cap", rate: 75, links: [], rest: [{ node: "a", item: "Desc_OreIron" }] }],
      s = solve(all, [], cap);
    expect(s.needs.a.Desc_OreIron).toBeCloseTo(75);
    expect(throughCap(cap[0], s)).toBeCloseTo(75);
  });

  it("keeps the shares of several sources", () => {
    // Biomass from wood and from leaves. Wood needs fewer machines.
    const all = (leaves: object, output: object) => [
        { id: "wood", piece: { net: { Desc_Wood: -60, Desc_GenericBiomass: 300 } } },
        { id: "leaves", piece: { net: { Desc_Leaves: -120, Desc_GenericBiomass: 60 } }, ...leaves },
        { id: "fuel", piece: { net: { Desc_GenericBiomass: -120, Desc_Biofuel: 60 } }, output: { item: "Desc_Biofuel", rate: 100, ...output } },
      ],
      two = ["wood", "leaves"].map((from) => ({ id: from, from, to: "fuel", item: "Desc_GenericBiomass" })),
      mix = (share: number) => [
        {
          parts: [
            { links: ["wood"], share: 1 - share },
            { links: ["leaves"], share },
          ],
        },
      ],
      flows = (share: number, leaves = {}, output = {}) => {
        const s = solve(all(leaves, output), two, [], mix(share));
        return [s.flows.wood, s.flows.leaves, s.runs.fuel * 60];
      };
    expect(solve(all({}, {}), two).flows.leaves).toBeCloseTo(0);
    for (const share of [0, 0.25, 0.5, 1]) expect(flows(share)).toEqual([200 * (1 - share), 200 * share, 100].map((v) => expect.closeTo(v, 4)));
    // The size of the plan can be free, and a limit then holds back all of it.
    expect(flows(0.5, { limit: 2 }, { most: true })).toEqual([120, 120, 120].map((v) => expect.closeTo(v, 4)));
    expect(flows(0.5, { limit: 1 })).toEqual([60, 60, 60].map((v) => expect.closeTo(v, 4)));
    const low = all({ limit: 1 }, {});
    expect(shortfalls(low, two, solve(low, two, [], mix(0.5)), [], mix(0.5))).toEqual([{ id: "fuel", by: [{ id: "leaves", run: expect.closeTo(100 / 60, 4) }] }]);
  });

  it("does at least what a node or a cap must, and leaves the rest over", () => {
    const mine = (more = {}) => ({ id: "mine", piece: { net: { ore: 120 } }, ...more }),
      smelter = (more = {}) => ({ id: "smelter", piece: { net: { ore: -30, ingot: 30 } }, output: { item: "ingot", rate: 30 }, ...more }),
      ore = [link("mine", "smelter", "ore")],
      free = { output: { item: "ingot", rate: 30, most: true } };
    const half = solve([mine({ least: 0.5 }), smelter()], ore);
    expect(half.runs).toEqual({ mine: expect.closeTo(0.5), smelter: expect.closeTo(1) });
    expect(half.spare.mine.ore).toBeCloseTo(30);
    // What is needed can be more, and a limit can be less.
    expect(solve([mine({ least: 0.1 }), smelter()], ore).runs.mine).toBeCloseTo(0.25);
    expect(solve([mine({ least: 2, limit: 1 }), smelter()], ore).runs.mine).toBeCloseTo(1);
    // An end with a free size does not grow for it by itself, only for size. It can also be larger than that.
    expect(solve([mine({ least: 1 }), smelter(free)], ore).runs).toEqual({ mine: expect.closeTo(1), smelter: expect.closeTo(1) });
    expect(solve([mine({ least: 1, size: 1 }), smelter(free)], ore).runs).toEqual({ mine: expect.closeTo(1), smelter: expect.closeTo(4) });
    expect(solve([mine({ size: 0.1 }), smelter(free)], ore).runs.smelter).toBeCloseTo(1);
    expect(solve([mine({ size: 0.5 }), smelter(free)], ore).runs.smelter).toBeCloseTo(2);
    // What a cap lets through at least makes the ones behind it work more. Without a most, more can go through it.
    const cap = (more = {}) => [{ id: "in", rate: Infinity, links: ["minesmelter"], ...more }];
    expect(solve([mine(), smelter()], ore, cap({ least: 60 })).spare.smelter.ingot).toBeCloseTo(60);
    expect(solve([mine(), smelter()], ore, cap({ least: 10 })).flows.minesmelter).toBeCloseTo(30);
    expect(solve([mine(), smelter(free)], ore, cap({ least: 60 })).runs.smelter).toBeCloseTo(2);
  });

  it("uses the one with a clock speed if two bring the same, in any order", () => {
    const nodes = [
        { id: "a", piece: { net: { ore: 1 } } },
        { id: "b", piece: { net: { ore: 1 } }, full: 2 },
        { id: "c", piece: { net: { ore: 1 } }, full: 0.5 },
        { id: "end", piece: { net: { ore: -1, bar: 1 } }, output: { item: "bar", rate: 1, most: true } },
      ],
      links = ["a", "b", "c"].map((from) => ({ id: from, from, to: "end", item: "ore" }));
    for (const [n, l] of [
      [nodes, links],
      [[...nodes].reverse(), [...links].reverse()],
    ])
      expect(solve(n, l).runs).toEqual({ a: 0, b: expect.closeTo(2), c: 0, end: expect.closeTo(2) });
  });
  it("finds the size of an end where a second source comes in later", () => {
    // The first source is enough until the end is at 3. From then on, the one with a clock speed brings the rest, and it also works for another output.
    const { runs, grown } = solve(
      [
        { id: "first", piece: { net: { ore: 1 } }, limit: 3 },
        { id: "second", piece: { net: { ore: 1 } }, full: 5 },
        { id: "other", piece: { net: { ore: -1, wire: 1 } }, output: { item: "wire", rate: 1 } },
        { id: "end", piece: { net: { ore: -1, bar: 1 } }, output: { item: "bar", rate: 2, most: true } },
      ],
      [
        { id: "1", from: "first", to: "end", item: "ore" },
        { id: "2", from: "second", to: "end", item: "ore" },
        { id: "3", from: "second", to: "other", item: "ore" },
      ],
    );
    expect(runs).toEqual({ first: expect.closeTo(3), second: expect.closeTo(5), other: expect.closeTo(1), end: expect.closeTo(7) });
    expect(grown).toEqual({ end: "second" });
  });
  it("shares between two outputs, also if a third one is not possible", () => {
    for (const most of [true, false]) {
      const output = { item: "bar", rate: 1, most },
        net = { ore: -1, bar: 1 },
        { runs } = solve(
          [
            { id: "mine", piece: { net: { ore: 1 } }, limit: 1 },
            { id: "a", piece: { net }, output },
            { id: "b", piece: { net }, output },
            // Nothing starts this loop.
            { id: "loop", piece: { net: { egg: -1, hen: 1 } } },
            { id: "back", piece: { net: { hen: -1, egg: 1 } } },
            { id: "c", piece: { net: { hen: -1, bar: 1 } }, output },
          ],
          [
            { id: "1", from: "mine", to: "a", item: "ore" },
            { id: "2", from: "mine", to: "b", item: "ore" },
            { id: "3", from: "loop", to: "back", item: "hen" },
            { id: "4", from: "back", to: "loop", item: "egg" },
            { id: "5", from: "loop", to: "c", item: "hen" },
          ],
        );
      expect(runs).toMatchObject({ a: expect.closeTo(0.5), b: expect.closeTo(0.5), c: 0 });
    }
  });
  it("is quick for a large plan", () => {
    const S = Array.from({ length: 80 }, (_, i) => ({ id: "s" + i, piece: { net: { ["i" + i]: -30, ["i" + (i + 1)]: 30 } }, ...(i === 79 && { output: { item: "i80", rate: 5 } }) })),
      t = performance.now(),
      s = solve(S, S.slice(1).map((q, i) => link("s" + i, q.id, "i" + (i + 1)))); // prettier-ignore
    expect(s.runs.s0).toBeCloseTo(1 / 6);
    expect(performance.now() - t).toBeLessThan(1000);
  });
  it("finds the largest of each output as if it were alone", () => {
    let seed = 1;
    const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647,
      COUNT = 8;
    let endless = 0;
    for (let n = 0; n < 300; n++) {
      // Most limits are 0, as in a plan, and some variables have no limit.
      const rows = Array.from({ length: 10 }, () => Array.from({ length: COUNT }, () => (random() < 0.4 ? Math.round(random() * 8 - 3) : 0))),
        limits = rows.map(() => (random() < 0.5 ? 0 : Math.ceil(random() * 9))),
        alone = (v: number) => {
          try {
            return maximize([Array.from({ length: COUNT }, (_, i) => +(i === v))], rows, limits)[v];
          } catch {
            return Infinity;
          }
        },
        all = Array.from({ length: COUNT }, (_, v) => v);
      for (const [v, most] of largest(all, rows, limits, COUNT).entries()) {
        const want = alone(v);
        if (want === Infinity) endless++;
        if (want < Infinity) expect(most, `${v} in ${n}`).toBeCloseTo(want, 6);
        else expect(most, `${v} in ${n}`).toBe(Infinity);
      }
    }
    expect(endless).toBeGreaterThan(100);
    expect(endless).toBeLessThan(2000);
  });
});
