// All the blueprints that a person added, in the groups of the game. A blueprint file does not say which group it is in: the save
// file of the session does (see categories.ts in the library).
import { Save, SaveError, type Added, type Group } from "../src/blueprint/index.js";

export interface OpenedFile {
  name: string;
  main?: File;
  config?: File;
}
export interface Session {
  /** The name of the folder, which is the name of the session. It is empty for files that came without a folder. */
  name: string;
  /** If the groups come from a save. */
  grouped: boolean;
  count: number;
  groups: Group<OpenedFile>[];
}
interface SavedFile {
  file: File;
  save: Save;
}

const items = new Map<string, Map<string, OpenedFile>>(),
  saves: SavedFile[] = [],
  /** The saves that this page read completely. undefined is one that it can't read. */
  complete = new Map<SavedFile, Save | undefined>();

/** Read the start of a save. It has the session and the time. */
async function start(file: File): Promise<SavedFile> {
  const START = 1e6;
  try {
    return { file, save: Save.read(await file.slice(0, START).arrayBuffer()) };
  } catch (e) {
    if (file.size <= START) throw e;
    // The list of the mods is at the start, and it can be long.
    return { file, save: Save.read(await file.arrayBuffer()) };
  }
}
/** One group with all blueprints, for a folder without a save. */
const ungrouped = (blueprints: OpenedFile[]): Group<OpenedFile>[] => {
  const sorted = [...blueprints].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  return [{ name: "Undefined", none: true, subcategories: [{ name: "Undefined", blueprints: sorted }] }];
};

/** Add files. The result has the problems, for the person. */
export async function add(files: Added[]): Promise<string[]> {
  const problems: string[] = [];
  for (const { path, file } of files) {
    const [, folder = "", name, end] = path.match(/^(?:.*?([^/]+)\/)?([^/]+)\.(sbp|sbpcfg|sav)$/i) ?? [];
    if (!name) continue;
    if (/^sav$/i.test(end)) {
      try {
        saves.push(await start(file));
      } catch (e) {
        if (!(e instanceof SaveError)) throw e;
        problems.push(`${file.name}: ${e.message}`);
      }
      continue;
    }
    if (!items.has(folder)) items.set(folder, new Map());
    const session = items.get(folder)!,
      item = session.get(name) ?? { name };
    item[/^sbp$/i.test(end) ? "main" : "config"] = file;
    session.set(name, item);
  }
  return problems;
}

/** The blueprints in their groups. The session that was saved last comes first. */
export async function sessions(): Promise<{ list: Session[]; problems: string[] }> {
  const problems: string[] = [],
    newest = [...saves].sort((a, b) => b.save.saved - a.save.saved),
    list: (Session & { saved: number })[] = [];
  for (const [name, all] of items) {
    const blueprints = [...all.values()].filter((i) => i.main);
    if (!blueprints.length) continue;
    // Files without a folder can be from any session, thus take the newest save.
    const found = newest.find((s) => !name || s.save.session === name);
    if (found && !complete.has(found))
      try {
        const save = Save.read(await found.file.arrayBuffer());
        // This throws if it can't read them.
        void save.categories;
        complete.set(found, save);
      } catch (e) {
        if (!(e instanceof SaveError)) throw e;
        problems.push(`${found.file.name}: ${e.message}`);
        complete.set(found, undefined);
      }
    const save = found && complete.get(found);
    list.push({ name, grouped: !!save?.categories.length, count: blueprints.length, saved: found?.save.saved ?? 0, groups: save?.group(blueprints) ?? ungrouped(blueprints) });
  }
  return { list: list.sort((a, b) => b.saved - a.saved || a.name.localeCompare(b.name)), problems };
}
/** The number of descriptions that came without their blueprint, and of saves. */
export const lonely = () => ({ configs: [...items.values()].flatMap((s) => [...s.values()]).filter((i) => !i.main), saves: saves.length });
