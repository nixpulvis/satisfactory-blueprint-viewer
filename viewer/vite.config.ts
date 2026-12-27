import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";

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

export default defineConfig({
  // Relative addresses, so that the page works in any folder of any static host.
  base: "./",
  plugins: [blueprints()],
  build: {
    outDir: "../site",
    emptyOutDir: true,
    target: "es2023",
    // The page uses new CSS such as light-dark(). Keep it as it is written.
    cssTarget: "esnext",
  },
});
