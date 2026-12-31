import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import { referenceOf } from "./api/reference.js";

/** The blueprints that the page serves: all .sbp files in public/blueprints. The page gets their names from "virtual:blueprints". */
function blueprints(): Plugin {
  const DIR = path.join(import.meta.dirname, "public/blueprints"),
    ID = "\0virtual:blueprints",
    list = () =>
      fs
        .readdirSync(DIR, { recursive: true, encoding: "utf8" })
        .map((f) => f.split(path.sep).join("/"))
        .filter((f) => f.endsWith(".sbp"))
        .sort()
        .map((f) => ({ name: f.slice(0, -4), config: fs.existsSync(path.join(DIR, f + "cfg")) }));
  return {
    name: "blueprints",
    resolveId: (id) => (id === "virtual:blueprints" ? ID : undefined),
    load: (id) => (id === ID ? `export default ${JSON.stringify(list())}` : undefined),
  };
}

/** All that the library exports, for the list of the API page. The page gets it from "virtual:api". */
function api(): Plugin {
  const ID = "\0virtual:api";
  return {
    name: "api",
    resolveId: (id) => (id === "virtual:api" ? ID : undefined),
    load: (id) => (id === ID ? `export default ${JSON.stringify(referenceOf(path.join(import.meta.dirname, "../dist")))}` : undefined),
  };
}

export default defineConfig({
  // Relative addresses, so that the page works in any folder of any static host.
  base: "./",
  plugins: [blueprints(), api()],
  // The examples of the API page import the library by its name, as an app does.
  resolve: { alias: [{ find: /^satisfactory-engine\/(model|blueprint|plan|factory)$/, replacement: path.join(import.meta.dirname, "../src/$1/index.ts") }] },
  build: {
    outDir: "../site",
    emptyOutDir: true,
    rolldownOptions: { input: ["index.html", "api.html"].map((page) => path.join(import.meta.dirname, page)) },
    // A page needs all of its code at the start to draw its models, thus it is not in small parts. Three.js alone is about 600 kB.
    chunkSizeWarningLimit: 1500,
    target: "es2023",
    // The page uses new CSS such as light-dark(). Keep it as it is written.
    cssTarget: "esnext",
  },
});
