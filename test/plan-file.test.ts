import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { Factory, Network, Plan, PlanError, type PlanData } from "../src/factory/index.js";
import { Item } from "../src/plan/index.js";

const read = (folder: string, name: string) => Factory.read(name, new Uint8Array(fs.readFileSync(path.join(import.meta.dirname, "../demo", folder, name + ".sbp"))).buffer),
  ingots = read("public/blueprints", "Iron Ingots"),
  rods = read("api/blueprints", "Iron Rods"),
  rod = Item.of("Desc_IronRod"),
  page = "https://example.com/composer/";

function ironRods() {
  const plan = new Plan({ name: "Größe 2 → 3" }),
    from = plan.add(ingots, { clock: 1.5 }),
    to = plan.add(rods, { at: [0, 4, 40], turns: -1, goal: { item: rod, rate: 240 } });
  plan.connect(from, to);
  return { plan, from, to };
}

describe("Plan", () => {
  it("has places and connections as plain data", () => {
    const { plan, from, to } = ironRods();
    expect(from).toEqual({ id: "p1", source: "file:Iron Ingots", x: 0, y: 0, z: 0, turn: 0, clock: 1.5 });
    expect(to).toMatchObject({ id: "p2", y: 4, z: 40, turn: 3, goal: { item: "Desc_IronRod", rate: 240 } });
    expect(plan.links).toEqual([{ id: "l1", from: "p1", fromPort: "", to: "p2", toPort: "", item: "Desc_IronIngot" }]);
    // Two copies of a factory need only one file.
    plan.add(rods);
    expect(plan.data.files?.map((f) => f.name)).toEqual(["Iron Ingots", "Iron Rods"]);
  });

  it("solves as a network with the same goals and limits", () => {
    const { plan, from, to } = ironRods(),
      network = new Network({
        nodes: [
          { id: "p1", factory: ingots },
          { id: "p2", factory: rods },
        ],
        links: [{ id: "l1", from: "p1", to: "p2", item: Item.of("Desc_IronIngot") }],
      }),
      goal = { p2: { goal: { item: rod, rate: 240 } } };
    expect(plan.solve().runs).toEqual(network.solve({ nodes: goal }).runs);
    expect(plan.solve().runs[to.id]).toBeCloseTo(240 / rods.analysis.net.get(rod)!);
    // A limit counts copies, and each one does more with a higher clock speed.
    from.limit = 1;
    expect(plan.solve().runs).toEqual(network.solve({ nodes: { ...goal, p1: { limit: 1.5 } } }).runs);
  });

  it("refuses what can't be", () => {
    const { plan, from, to } = ironRods();
    expect(() => plan.connect(to, from)).toThrow("makes nothing that");
    expect(() => plan.connect({ ...from, id: "x" }, to, rod)).toThrow("no place x");
    expect(() => plan.add(rods.with({ buildings: rods.buildings.slice(1) }))).toThrow("another factory with the name Iron Rods");
    plan.add("example:rods");
    expect(() => plan.solve()).toThrow("no factory for example:rods");
    plan.factories.set("example:rods", rods);
    expect(plan.solve().runs.p3).toBeDefined();
  });

  it("brings back the same plan from a link and a file", async () => {
    const { plan } = ironRods(),
      link = await plan.linkTo(page + "#old");
    expect(link).toMatch(/^https:\/\/example\.com\/composer\/#plan2=[\w-]+$/);
    expect(Plan.isLink(link)).toBe(true);
    for (const same of [await Plan.fromLink(link), Plan.read(plan.write())]) {
      expect(same.name).toBe(plan.name);
      expect(same.data).toEqual(plan.data);
      expect(same.solve().runs).toEqual(plan.solve().runs);
      // The factory comes from the file in the plan.
      expect(same.factoryAt(same.places[0])!.buildings.length).toBe(ingots.buildings.length);
    }
  });

  it("keeps what an app has more, and can go without the files", () => {
    interface Mine extends PlanData {
      outposts: { id: string; standby: boolean }[];
    }
    const data: Mine = { places: [], links: [], outposts: [{ id: "o", standby: true }], files: [{ name: "A", main: "AAAA" }] },
      plan = new Plan({ name: "Mine", data });
    expect(Plan.read<Mine>(plan.write()).data).toEqual(data);
    expect(Plan.read<Mine>(plan.write({ files: false })).data).toEqual({ places: [], links: [], outposts: data.outposts });
  });

  it("does not open a link that lost its end, one of another version, or other text", async () => {
    const link = await ironRods().plan.linkTo(page);
    await expect(Plan.fromLink(link.slice(0, -20))).rejects.toThrow(PlanError);
    await expect(Plan.fromLink(page + "#plan1=abc")).rejects.toThrow("another version");
    await expect(Plan.fromLink(page)).rejects.toThrow("no plan");
    expect(Plan.isLink(page)).toBe(false);
    for (const text of ["", "5", "null", "{}", '{"composer":1,"places":{},"links":[]}']) expect(() => Plan.read(text)).toThrow(PlanError);
  });
});
