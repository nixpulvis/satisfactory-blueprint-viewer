import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { GAME_DATA, Phase, Recipe, Unlock } from "../src/factory/index.js";

const of = (...keys: string[]) => new Set(keys.map((key) => Unlock.of(key)!)),
  plastic = Recipe.of("Recipe_Plastic");

describe("Unlock", () => {
  it("has the milestones, the MAM and the alternate recipes, in this order", () => {
    const kinds = Unlock.all.map((u) => u.kind);
    expect([...new Set(kinds)]).toEqual(["milestone", "mam", "alternate"]);
    expect(kinds.lastIndexOf("milestone")).toBeLessThan(kinds.indexOf("mam"));
    expect(Unlock.all[0].group).toBe("Tier 0");
    expect(Unlock.of("Tier 3 - Coal Power")).toMatchObject({ kind: "milestone", group: "Tier 3", name: "Coal Power", phase: 1 });
    expect(Unlock.of("Quartz Research - Silica")).toMatchObject({ kind: "mam", group: "Quartz Research", name: "Silica", phase: undefined });
    expect(Unlock.of("Recipe_Alternate_Screw")).toMatchObject({ kind: "alternate", group: "ConstructorMk1", name: "Cast Screws" });
    expect(Unlock.of("Nothing")).toBeUndefined();
  });
  it("knows which phase opens a tier", () => {
    const phaseOf = (tier: number) => Unlock.all.find((u) => u.group === `Tier ${tier}`)!.phase;
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(phaseOf)).toEqual([undefined, undefined, undefined, 1, 1, 2, 2, 3, 3, 4]);
    expect(Phase.all.length).toBe(5);
  });
  it("says what a player can use", () => {
    expect(Unlock.has(new Set(), plastic)).toBe(false);
    expect(Unlock.has(of("Tier 5 - Oil Processing"), plastic)).toBe(true);
    expect(Unlock.has(new Set(Unlock.all), plastic)).toBe(true);
    // All of them work if everything is unlocked.
    expect(Recipe.all.filter((r) => !Unlock.has(new Set(Unlock.all), r))).toEqual([]);
  });
  it("needs the machine of a recipe too", () => {
    const rod = Recipe.of("Recipe_IronRod");
    expect(Unlock.waysTo(rod)).toEqual([]);
    expect(Unlock.has(new Set(), rod)).toBe(false);
    expect(Unlock.has(of("Tier 0 - HUB Upgrade 3"), rod)).toBe(true);
    expect(Unlock.has(of("Recipe_Alternate_Screw"), Recipe.of("Recipe_Alternate_Screw"))).toBe(false);
  });
  it("knows more than one way", () => {
    const silica = Recipe.of("Recipe_Silica"),
      packed = Recipe.of("Recipe_PackagedTurboFuel");
    expect(Unlock.has(of("Quartz Research - Silica", "Tier 0 - HUB Upgrade 3"), silica)).toBe(true);
    expect(Unlock.has(of("Tier 7 - Bauxite Refinement", "Tier 0 - HUB Upgrade 3"), silica)).toBe(true);
    // One way of this one needs two things together.
    expect(Unlock.has(of("Sulfur Research - Compacted Coal", "Tier 5 - Fluid Packaging"), packed)).toBe(false);
    expect(Unlock.has(of("Sulfur Research - Compacted Coal", "Tier 5 - Fluid Packaging", "Tier 5 - Oil Processing"), packed)).toBe(true);
  });
  it("lists what each one unlocks", () => {
    const steel = Unlock.of("Tier 3 - Basic Steel Production")!;
    expect(steel.recipes).toContain(Recipe.of("Recipe_IngotSteel"));
    expect(steel.buildings).toContain("FoundryMk1");
    expect(Unlock.of("Recipe_Alternate_Screw")!.recipes).toEqual([Recipe.of("Recipe_Alternate_Screw")]);
    expect(Unlock.all.filter((u) => !u.recipes.length && !u.buildings.length)).toEqual([]);
    expect(Unlock.all.filter((u) => u.kind === "alternate").every((u) => Recipe.of(u.key).isAlternate)).toBe(true);
  });
  it("leaves what is not known, such as from a mod, unlocked", () => {
    expect(Unlock.has(new Set(), Recipe.of("Recipe_ThingOfAMod"))).toBe(true);
    expect(Unlock.has(new Set(), "toString")).toBe(true);
  });
  it("can be plain data", () => {
    expect(JSON.parse(JSON.stringify([Unlock.of("Tier 3 - Coal Power")]))).toEqual(["Tier 3 - Coal Power"]);
  });
});

it("the README and CONTRIBUTING name the version of the game that the data has", () => {
  for (const file of ["README.md", "CONTRIBUTING.md"]) expect(fs.readFileSync(file, "utf8")).toContain(`game version ${GAME_DATA.version}`);
});
