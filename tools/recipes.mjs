// Makes src/items/data/recipes.json from the data of SatisfactoryTools (MIT license): https://github.com/greeny/SatisfactoryTools
//
//   node tools/recipes.mjs data1.0.json
import fs from "node:fs";
import path from "node:path";

const { items, recipes, buildings, generators } = JSON.parse(fs.readFileSync(process.argv[2], "utf8")),
  short = (c) => c.replace(/_C$/, ""),
  machine = (c) => short(c).replace(/^Desc_/, ""),
  list = (l) => l.map(({ item, amount }) => [short(item), amount]),
  made = Object.values(recipes).filter((r) => r.inMachine && !r.forBuilding && r.producedIn.length),
  // The data does not have what is left of a fuel rod. These numbers are from the wiki: https://satisfactory.wiki.gg/wiki/Nuclear_Power_Plant
  WASTE = { Desc_NuclearFuelRod: ["Desc_NuclearWaste", 50], Desc_PlutoniumFuelRod: ["Desc_PlutoniumWaste", 10] },
  used = new Set([...made.flatMap((r) => [...r.ingredients, ...r.products]).map((i) => i.item), ...Object.values(generators).flatMap((g) => g.fuel)]),
  sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
const out = {
  // The name, 1 for a fluid, and the points in an AWESOME Sink. Without points, the sink does not take it.
  items: sorted(
    Object.fromEntries(
      [...used].map((c) => {
        const { name, liquid, sinkPoints } = items[c],
          // The data has no points for the capsule, because they go to a counter of their own. The number is from the wiki.
          points = c === "Desc_AlienDNACapsule_C" ? 1000 : sinkPoints;
        return [short(c), liquid ? [name, 1] : points ? [name, 0, points] : [name]];
      }),
    ),
  ),
  // The power at 100% in MW, and the exponent for a different clock speed.
  machines: sorted(
    Object.fromEntries(
      [...new Set(made.flatMap((r) => r.producedIn))].map((c) => [machine(c), [buildings[c].metadata.powerConsumption, buildings[c].metadata.powerConsumptionExponent]]),
    ),
  ),
  // The power in MW, the water in m³ per minute, and for each fuel: how many it burns in a minute, and what is left of one.
  generators: sorted(
    Object.fromEntries(
      Object.values(generators).map((g) => [
        machine(g.className),
        {
          mw: g.powerProduction,
          water: (g.powerProduction * g.waterToPowerRatio * 60) / 1000,
          fuels: g.fuel.map((c) => [short(c), +((g.powerProduction * 60) / items[c].energyValue).toFixed(6), ...(WASTE[short(c)] ? [WASTE[short(c)]] : [])]),
        },
      ]),
    ),
  ),
  recipes: sorted(
    Object.fromEntries(
      made.map((r) => [
        short(r.className),
        // The power of a recipe with a variable power is its mean.
        {
          name: r.name,
          machine: machine(r.producedIn[0]),
          time: r.time,
          in: list(r.ingredients),
          out: list(r.products),
          ...(r.isVariablePower && { mw: (r.minPower + r.maxPower) / 2 }),
        },
      ]),
    ),
  ),
};
const lines = (o) =>
  "{\n" +
  Object.entries(o)
    .map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
    .join(",\n") +
  "\n  }";
fs.writeFileSync(
  path.join(import.meta.dirname, "../src/items/data/recipes.json"),
  "{\n" +
    Object.entries(out)
      .map(([k, v]) => `  ${JSON.stringify(k)}: ${lines(v)}`)
      .join(",\n") +
    "\n}\n",
);
console.log(`${made.length} recipes, ${used.size} items`);
