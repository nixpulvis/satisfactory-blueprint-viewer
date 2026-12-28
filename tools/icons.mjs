// Makes src/blueprint/data/icons.json: the number that the game has for the icon of each item. A blueprint and a sign save that number.
// The list is from Satisfactory-Icons (MIT license): https://github.com/SyBozz/Satisfactory-Icons
//
//   curl -o icons.lua https://raw.githubusercontent.com/SyBozz/Satisfactory-Icons/main/icons/all-icons.lua
//   node tools/icons.mjs icons.lua
import fs from "node:fs";
import path from "node:path";

const DATA = path.join(import.meta.dirname, "../src"),
  { items } = JSON.parse(fs.readFileSync(path.join(DATA, "plan/data/recipes.json"), "utf8")),
  icons = new Map();
// Some items are there twice, mostly because the game hides an old icon. For the fluids the second one counts, and for these three the first.
const FIRST = ["Biomass", "Dark Matter Crystal", "Supercomputer"];
for (const [, id, name] of fs.readFileSync(process.argv[2], "utf8").matchAll(/\[(\d+)\]="([^"]+)"/g)) if (!FIRST.includes(name) || !icons.has(name)) icons.set(name, +id);

const list = Object.entries(items)
  .map(([type, item]) => [type, icons.get(item[0])])
  .filter(([, id]) => id !== undefined)
  .sort(([a], [b]) => (a < b ? -1 : 1));
fs.writeFileSync(path.join(DATA, "blueprint/data/icons.json"), "{\n" + list.map(([type, id]) => `  ${JSON.stringify(type)}: ${id}`).join(",\n") + "\n}\n");
console.log(`${list.length} of ${Object.keys(items).length} items have an icon`);
