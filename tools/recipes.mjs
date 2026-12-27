// Makes src/plan/data/recipes.json from the data of SatisfactoryTools (MIT license): https://github.com/greeny/SatisfactoryTools
//
//   node tools/recipes.mjs data1.0.json
import fs from "node:fs";
import path from "node:path";

const { items, recipes, buildings } = JSON.parse(fs.readFileSync(process.argv[2], "utf8")),
  short = (c) => c.replace(/_C$/, ""),
  machine = (c) => short(c).replace(/^Desc_/, ""),
  list = (l) => l.map(({ item, amount }) => [short(item), amount]),
  made = Object.values(recipes).filter((r) => r.inMachine && !r.forBuilding && r.producedIn.length),
  used = new Set(made.flatMap((r) => [...r.ingredients, ...r.products]).map((i) => i.item)),
  sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
const out = {
  items: sorted(Object.fromEntries([...used].map((c) => [short(c), items[c].liquid ? [items[c].name, 1] : [items[c].name]]))),
  // The power at 100% in MW, and the exponent for a different clock speed.
  machines: sorted(
    Object.fromEntries(
      [...new Set(made.flatMap((r) => r.producedIn))].map((c) => [machine(c), [buildings[c].metadata.powerConsumption, buildings[c].metadata.powerConsumptionExponent]]),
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
  path.join(import.meta.dirname, "../src/plan/data/recipes.json"),
  "{\n" +
    Object.entries(out)
      .map(([k, v]) => `  ${JSON.stringify(k)}: ${lines(v)}`)
      .join(",\n") +
    "\n}\n",
);
console.log(`${made.length} recipes, ${used.size} items`);
