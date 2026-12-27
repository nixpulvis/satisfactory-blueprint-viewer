// Makes src/blueprint/data/descriptions.json: the text that the game shows for each building, its power, and what unlocks it.
// Nobody writes these texts here. After an update of the game, get the two files again and run this:
//
//   curl -o docs.json "https://satisfactory.wiki.gg/index.php?title=Template:DocsBuildings.json&action=raw"
//   curl -o tools.json https://raw.githubusercontent.com/greeny/SatisfactoryTools/master/data/data1.0.json
//   node tools/descriptions.mjs docs.json tools.json
//
// The first is the documentation file of the game, in the form that the Satisfactory Wiki keeps up to date.
// The second fills in the few buildings that the wiki leaves out.
import fs from "node:fs";
import path from "node:path";

const read = (f) => JSON.parse(fs.readFileSync(f, "utf8")),
  data = (f) => path.join(import.meta.dirname, "../src/blueprint/data", f),
  short = (c) => c.replace(/^(Desc|BP|Build)_/, "").replace(/_C$/, ""),
  plain = (s) =>
    s
      .replace(/<br ?\/?>/g, "\n")
      .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
      .replace(/\r/g, "")
      .replace(/\n{2,}/g, "\n")
      .trim(),
  // The class of a building and the class of its description can have the same words in a different order.
  same = (type) =>
    type
      .replace(/(Mk\d)/, "_$1")
      .split("_")
      .filter(Boolean)
      .sort()
      .join("_");
const [docs, tools] = process.argv.slice(2).map(read),
  out = {};
for (const b of Object.values(tools.buildings)) out[short(b.className)] = { text: plain(b.description) };
for (const versions of Object.values(docs)) {
  const b = versions.find((v) => v.stable) ?? versions[0];
  if (b.isVehicle || !b.description) continue;
  out[short(b.className)] = {
    text: plain(b.description),
    ...(b.powerUsage && { needs: b.powerUsage }),
    ...(b.powerGenerated && { makes: b.powerGenerated }),
    ...(b.unlockedBy && { unlock: plain(b.unlockedBy).replace(/\s*\n\s*/g, " ") }),
  };
}
const others = new Map(Object.keys(out).map((type) => [same(type), type])),
  missing = [];
for (const type of Object.keys(read(data("buildings.json")))) {
  if (out[type]) continue;
  const other = others.get(same(type));
  if (other) out[type] = out[other];
  else missing.push(type);
}
const lines = Object.keys(out)
  .sort()
  .map((type) => `${JSON.stringify(type)}: ${JSON.stringify(out[type])}`);
fs.writeFileSync(data("descriptions.json"), `{\n${lines.join(",\n")}\n}\n`);
console.log(`${lines.length} buildings. The game has no text for: ${missing.join(", ")}`);
