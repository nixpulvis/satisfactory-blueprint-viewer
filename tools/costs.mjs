// Makes src/factory/data/costs.json: what the buildings cost that saved.json does not have, because nobody measured them in a file of the game. The game permits
// some of them in no blueprint, such as a miner or the Space Elevator.
//
//   curl -o recipes.json "https://satisfactory.wiki.gg/index.php?title=Template:DocsRecipes.json&action=raw"
//   node tools/costs.mjs recipes.json
//
// The download has the cost of each building, from the documentation file of the game.
import fs from "node:fs";
import path from "node:path";

const DATA = path.join(import.meta.dirname, "../src/factory/data"),
  recipes = JSON.parse(fs.readFileSync(process.argv[2], "utf8")),
  data = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8")),
  { buildings } = data("saved.json"),
  costs = Object.keys(data("descriptions.json"))
    .filter((type) => !buildings[type])
    .sort()
    .flatMap((type) => {
      const made = recipes[`Recipe_${type}_C`]?.find((r) => r.stable);
      return made?.ingredients.length ? [[type, made.ingredients.map(({ item, amount }) => [item.replace(/_C$/, ""), amount])]] : [];
    });
fs.writeFileSync(path.join(DATA, "costs.json"), "{\n" + costs.map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") + "\n}\n");
console.log(`${costs.length} buildings`);
