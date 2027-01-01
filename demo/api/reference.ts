// Reads the names, the types and the comments of all that the library exports, from the .d.ts files in dist. vite.config.ts gives them to the page.
import fs from "node:fs";
import path from "node:path";

export interface Entry {
  module: "factory" | "model" | "blueprint";
  name: string;
  kind: "function" | "const" | "class" | "interface" | "type";
  /** Its comment in the code, as plain text. */
  text: string;
  /** Its declaration, without export and declare. */
  code: string;
}
type Found = Omit<Entry, "module">;

const DECLARED = /^export (?:declare )?(?:abstract )?(function|const|class|interface|type) (\w+)/;
/** How many brackets a line opens. Those in a comment or a text do not count, and an arrow is not a bracket. */
const depth = (line: string) =>
  [...(/^\s*(\/\*\*|\*)/.test(line) ? "" : line.replace(/=>|"[^"]*"/g, ""))].reduce((n, c) => n + ("({[<".includes(c) ? 1 : ")}]>".includes(c) ? -1 : 0), 0);

/** All declarations of one file. */
function declarations(file: string): Map<string, Found> {
  const found = new Map<string, Found>(),
    lines = fs.readFileSync(file, "utf8").split("\n");
  let comment: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith("/**")) {
      comment = [];
      while (!lines[i].includes("*/")) comment.push(lines[i++]);
      comment.push(lines[i]);
      continue;
    }
    const [, kind, name] = DECLARED.exec(lines[i]) ?? [];
    if (name) {
      const code = [lines[i]];
      // A type with more than one form goes on after a bracket closes, up to its semicolon.
      const last = kind === "type" ? /;$/ : /[;}]$/;
      for (let open = depth(lines[i]); (open > 0 || !last.test(lines[i])) && i + 1 < lines.length;) {
        code.push(lines[++i]);
        open += depth(lines[i]);
      }
      // Without what is private or protected, with its comments, and without the paths of the files inside the package.
      const own = code
          .join("\n")
          .replace(/^( {4}\/\*\*(?:(?!\*\/)[\s\S])*\*\/\n)? {4}(private|protected) (?:[^\n{]*\{\n(?: {8}.*\n)* {4}\}.*|.*)\n/gm, "")
          .replace(/import\("[^"]+"\)\./g, ""),
        before = found.get(name);
      // A function can have more than one declaration.
      found.set(name, {
        name,
        kind: kind as Found["kind"],
        text: comment.map((line) => line.replace(/^\s*(\/\*\*|\*\/|\*(?!\/))\s?|\s*\*\/\s*$/g, "").trim()).join("\n").replace("@deprecated ", "Older: ").trim(), // prettier-ignore
        code: (before ? before.code + "\n" : "") + own.replace(/^export (declare )?/, ""),
      });
    }
    comment = [];
  }
  return found;
}

/** What one entry point exports, in the order of its index. */
function entries(index: string): Found[] {
  if (!fs.existsSync(index)) throw new Error(`${index} is not there. Run "npm run build" first.`);
  const list: Found[] = [],
    text = fs.readFileSync(index, "utf8");
  for (const [, names, from] of text.matchAll(/export (?:\*|\{([^}]*)\}) from "(.+?)\.js"/g)) {
    const all = declarations(path.join(path.dirname(index), from + ".d.ts"));
    if (!names) list.push(...all.values());
    else
      for (const name of names.split(",").map((n) => n.trim().replace(/^type /, ""))) {
        if (!name) continue;
        const one = all.get(name);
        if (!one) throw new Error(`${from}.d.ts has no ${name}`);
        list.push(one);
      }
  }
  return list;
}

/** All that a person can import from the package. dist is its folder with the built files. It fails if an export has no comment. */
export function referenceOf(dist: string): Entry[] {
  const all = (["factory", "model", "blueprint"] as const).flatMap((module) => entries(path.join(dist, module, "index.d.ts")).map((entry) => ({ module, ...entry }))),
    bare = all.filter(({ text }) => !text).map(({ name }) => name);
  if (bare.length) throw new Error(`These exports need a comment: ${bare.join(", ")}`);
  return all;
}
