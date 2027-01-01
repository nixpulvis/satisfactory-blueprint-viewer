// Opens the built package as a Node program does, without a bundler, and reads a blueprint with it. Then it compiles the code in the README.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { Factory } from "satisfactory-engine/factory";

const { buffer, byteOffset, byteLength } = fs.readFileSync(new URL("fixtures/container-and-belts.sbp", import.meta.url));
const factory = Factory.readBlueprint("container-and-belts", buffer.slice(byteOffset, byteOffset + byteLength));
assert.equal(factory.buildings.length, 10);
assert.ok(factory.countBuildings().length > 0);
console.log("The package works in Node.");

// The code of the README, as an app would compile it.
const samples = [...fs.readFileSync("README.md", "utf8").matchAll(/```ts\n(.*?)```/gs)].map(([, code]) => code);
assert.ok(samples.length > 0, "The README has no code.");
const folder = fs.mkdtempSync("test/readme-");
try {
  samples.forEach((code, i) => fs.writeFileSync(`${folder}/sample${i}.ts`, code));
  const config = { extends: "../../tsconfig.json", compilerOptions: { noEmit: true, rootDir: "../..", noUnusedLocals: false }, include: ["*.ts"] };
  fs.writeFileSync(`${folder}/tsconfig.json`, JSON.stringify(config));
  execFileSync("npx", ["tsc", "-p", folder], { stdio: "inherit" });
} finally {
  fs.rmSync(folder, { recursive: true });
}
console.log(`The README's code compiles (${samples.length} samples).`);
