// Finds where the power lines join each type of building, from blueprints that the game saved. The result goes in src/blueprint/power.ts.
// Usage: npm run build && node tools/joints.mjs <folder with .sbp files>
// It prints each type with its places, and how many wires end there. Files of older game versions can have other places, so it shows the game build too.
import fs from "node:fs";
import path from "node:path";
import { Matrix4, Quaternion, Vector3 } from "three";
import { readBlueprint } from "../dist/blueprint/index.js";

const folder = process.argv[2],
  found = {};
for (const name of fs.readdirSync(folder).filter((f) => f.endsWith(".sbp"))) {
  let blueprint;
  try {
    const { buffer, byteOffset, byteLength } = fs.readFileSync(path.join(folder, name));
    blueprint = readBlueprint(name, buffer.slice(byteOffset, byteOffset + byteLength));
  } catch (error) {
    console.error(`${name}: ${error.message}`);
    continue;
  }
  const byId = new Map(blueprint.buildings.map((b) => [b.id, b]));
  for (const { wire, line, position } of blueprint.buildings) {
    // The place of a wire is its second end.
    const ends = line ?? [undefined, position];
    wire?.forEach((id, i) => {
      const b = byId.get(id);
      if (!b || !ends[i]) return;
      const at = new Matrix4().compose(new Vector3(...b.position), new Quaternion(...b.rotation), new Vector3(...b.scale)).invert(),
        place = new Vector3(...ends[i])
          .applyMatrix4(at)
          .toArray()
          .map((v) => (Math.round(v * 20) / 20 + 0).toFixed(2))
          .join(", "),
        list = (found[`${b.type} (build ${blueprint.gameBuild})`] ??= {});
      list[place] = (list[place] ?? 0) + 1;
    });
  }
}
for (const [type, places] of Object.entries(found).sort(([a], [b]) => a.localeCompare(b))) {
  const top = Object.entries(places).sort(([, a], [, b]) => b - a);
  console.log(
    `${type}: ${top
      .slice(0, 4)
      .map(([place, n]) => `[${place}] × ${n}`)
      .join("   ")}`,
  );
}
