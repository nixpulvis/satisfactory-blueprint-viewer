// Opens the built package as a Node program does, without a bundler, and reads a blueprint with it.
import assert from "node:assert/strict";
import fs from "node:fs";
import { Factory } from "satisfactory-engine/factory";

const { buffer, byteOffset, byteLength } = fs.readFileSync(new URL("fixtures/container-and-belts.sbp", import.meta.url));
const factory = Factory.read("container-and-belts", buffer.slice(byteOffset, byteOffset + byteLength));
assert.equal(factory.buildings.length, 10);
assert.ok(factory.countBuildings().length > 0);
console.log("The package works in Node.");
