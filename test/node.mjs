// Opens the built package as a Node program does, without a bundler, and reads a blueprint with it.
import assert from "node:assert/strict";
import fs from "node:fs";
import { countBuildings, readBlueprint } from "satisfactory-blueprint-viewer/blueprint";

const { buffer, byteOffset, byteLength } = fs.readFileSync(new URL("fixtures/container-and-belts.sbp", import.meta.url));
const blueprint = readBlueprint("container-and-belts", buffer.slice(byteOffset, byteOffset + byteLength));
assert.equal(blueprint.buildings.length, 10);
assert.ok(countBuildings(blueprint).length > 0);
console.log("The package works in Node.");
