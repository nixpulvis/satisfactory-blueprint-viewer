// The groups that the player made for the blueprints in the build menu. The game keeps them in the save file (.sav), and not in
// the files of the blueprints. A save can have hundreds of megabytes inside, thus this reads only the part that has the groups.
import { SatisfactorySaveHeader, SaveReader } from "./parser.js";
import { inflate } from "pako";

/** A subcategory of the build menu, with its blueprints in the order of the game. A save has their names, and `group` puts your own blueprints there. */
export interface Subcategory<T = string> {
  name: string;
  blueprints: T[];
}
/** A category of the build menu. */
export interface Category<T = string> {
  name: string;
  /** The category of the game for each blueprint that the player did not put in one. */
  none: boolean;
  subcategories: Subcategory<T>[];
}

/** In the order of their names, with numbers by their value. */
const byName = <T extends { name: string }>(blueprints: Iterable<T>) => [...blueprints].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

/** The error for a file that is not a save, or that this version cannot read. You can show the message to the person. */
export class SaveError extends Error {}

function header(file: ArrayBuffer) {
  try {
    const reader = new SaveReader(file),
      { sessionName, saveDateTime } = SatisfactorySaveHeader.Parse(reader);
    return { session: sessionName, saved: Number(saveDateTime), end: reader.getBufferPosition() };
  } catch (cause) {
    throw new SaveError("This is not a save file, or it comes from a version of the game that this page can't read.", { cause });
  }
}

/** The places of the compressed parts of a save, and a function that opens a range of them. */
function parts(file: ArrayBuffer, from: number) {
  const v = new DataView(file),
    list: [start: number, end: number][] = [];
  for (let at = from; at < v.byteLength;) {
    if (v.getUint32(at, true) !== 0x9e2a83c1) throw new RangeError("A part of the save starts in the wrong place.");
    // The newer form has one byte more, for the type of the compression.
    const more = v.getUint32(at + 4, true) === 0 ? 0 : 1,
      start = at + 48 + more,
      end = start + v.getInt32(at + 32 + more, true);
    if (end <= start || end > v.byteLength) throw new RangeError("A part of the save has the wrong size.");
    list.push([start, end]);
    at = end;
  }
  const open = (i: number) => inflate(new Uint8Array(file, ...([list[i][0], list[i][1] - list[i][0]] as const)));
  return { count: list.length, open };
}
function join(a: Uint8Array, b: Uint8Array): Uint8Array {
  const c = new Uint8Array(a.length + b.length);
  c.set(a);
  c.set(b, a.length);
  return c;
}
const ascii = (s: string) => Uint8Array.from(s + "\0", (c) => c.charCodeAt(0));
function find(data: Uint8Array, what: Uint8Array, from = 0) {
  for (let i = data.indexOf(what[0], from); i >= 0; i = data.indexOf(what[0], i + 1)) if (what.every((b, k) => data[i + k] === b)) return i;
  return -1;
}

const NAME = ascii("mBlueprintCategoryRecords");
/** The data of the list of groups, from its type to its end. */
function categoryData(file: ArrayBuffer, from: number) {
  const { count, open } = parts(file, from);
  // The list is near the end of a save, thus start there. The name can be in two parts, thus keep the start of the part that comes after.
  let next: Uint8Array = new Uint8Array();
  for (let i = count - 1; i >= 0; i--) {
    const own: Uint8Array = open(i);
    let data = join(own, next.subarray(0, NAME.length));
    const at = find(data, NAME);
    if (at >= 0 && at < own.length) {
      const start = at + NAME.length;
      data = own;
      const need = (n: number) => {
        while (data.length < n && i + 1 < count) data = join(data, open(++i));
      };
      need(start + 1000);
      const { size, content } = arrayType(data, start);
      need(content + size);
      return data.subarray(content, content + size);
    }
    next = own;
  }
}

const int = (d: Uint8Array, at: number) => new DataView(d.buffer, d.byteOffset).getInt32(at, true);
/** A text of the game: its length, then its characters. A length below zero is for two bytes in each character. */
function text(d: Uint8Array, at: number): [text: string, end: number] {
  const n = int(d, at),
    end = at + 4 + (n < 0 ? -2 * n : n);
  if (end > d.length) throw new RangeError("A text goes over the end.");
  if (!n) return ["", end];
  return [n < 0 ? new TextDecoder("utf-16le").decode(d.subarray(at + 4, end - 2)) : new TextDecoder("utf-8").decode(d.subarray(at + 4, end - 1)), end];
}
/**
 * The header of a list, from its type. Before game version 1.2 it has the size and then the type of the entries.
 * After that it has the type of the entries first, as a tree: each name comes with the number of names below it.
 */
function arrayType(d: Uint8Array, start: number): { size: number; content: number } {
  let [type, at] = text(d, start);
  if (type !== "ArrayProperty") throw new RangeError("The groups are not a list.");
  // In the old form, the four bytes after the size are zero. In the new form, the length of the next name is there.
  if (int(d, at + 4) === 0) return { size: int(d, at), content: text(d, at + 8)[1] + 1 };
  let left = int(d, at);
  at += 4;
  for (; left > 0; left--) {
    [, at] = text(d, at);
    left += int(d, at);
    at += 4;
  }
  return { size: int(d, at), content: at + 5 };
}

/** Find the groups in the data of the list. It goes from one known name to the next, thus it does not need the names between them. */
function categories(d: Uint8Array): Category[] {
  const names = ["CategoryName", "IconID", "SubCategoryName", "MenuPriority", "BlueprintNames"] as const,
    marks = names.map((name) => ({ name, bytes: ascii(name) }));
  type Sorted<T> = T & { priority: number };
  const out: Sorted<Omit<Category, "subcategories"> & { subcategories: Sorted<Subcategory>[] }>[] = [];
  let priority = (_: number) => {};
  for (let at = 0; at < d.length;) {
    // A name starts after its length.
    const mark = marks.find(({ bytes }) => d[at] === bytes.length && int4(d, at) === bytes.length && bytes.every((b, k) => d[at + 4 + k] === b));
    if (!mark) {
      at++;
      continue;
    }
    const type = at + 4 + mark.bytes.length,
      // After the type of a single value there are 9 bytes in each version of the game: its size and two others.
      content = text(d, type)[1] + 9,
      category = out.at(-1),
      sub = category?.subcategories.at(-1);
    at = content;
    if (mark.name === "CategoryName") {
      const [name, end] = text(d, content),
        c = { name, none: false, subcategories: [], priority: 0 };
      out.push(c);
      priority = (p) => (c.priority = p);
      at = end;
    } else if (mark.name === "IconID") {
      if (category) category.none = int(d, content) === -1;
    } else if (mark.name === "SubCategoryName") {
      const [name, end] = text(d, content),
        s = { name, blueprints: [], priority: 0 };
      category?.subcategories.push(s);
      priority = (p) => (s.priority = p);
      at = end;
    } else if (mark.name === "MenuPriority") {
      priority(new DataView(d.buffer, d.byteOffset).getFloat32(content, true));
    } else {
      const list = arrayType(d, type),
        count = int(d, list.content);
      at = list.content + 4;
      for (let i = 0; i < count; i++) {
        const [name, end] = text(d, at);
        sub?.blueprints.push(name);
        at = end;
      }
    }
  }
  const order = <T extends { priority: number }>(l: T[]) => l.sort((a, b) => a.priority - b.priority);
  return order(out)
    .sort((a, b) => Number(a.none) - Number(b.none))
    .map(({ name, none, subcategories }) => ({
      name,
      none,
      subcategories: order(subcategories).map(({ name, blueprints }) => ({ name, blueprints })),
    }));
}
const int4 = (d: Uint8Array, at: number) => (at + 4 <= d.length ? int(d, at) : 0);

/** A save file of the game (`.sav`). It contains the name of the session and the blueprint categories of the build menu. */
export class Save {
  /** The name of the session. The game has a folder with this name for the blueprints. */
  readonly session: string;
  /** When the game saved it, in milliseconds since 1970. */
  readonly saved: number;
  /** Where the compressed parts start. */
  private readonly end: number;
  private known?: Category[];

  private constructor(private readonly file: ArrayBuffer) {
    ({ session: this.session, saved: this.saved, end: this.end } = header(file));
  }
  /**
   * Read a save. It throws a SaveError if it is not one. For only the session and the time, the first megabyte of the file is enough, unless it has very many
   * mods.
   */
  static read(file: ArrayBuffer): Save {
    return new Save(file);
  }
  /**
   * The categories of the blueprints, in the order of the build menu. A save from before Update 7 has none. This needs the complete file, and throws a SaveError
   * if it can't read them.
   */
  get categories(): Category[] {
    if (this.known) return this.known;
    try {
      const data = categoryData(this.file, this.end);
      return (this.known = data ? categories(data) : []);
    } catch (cause) {
      throw new SaveError("The groups of the blueprints in this save can't be read.", { cause });
    }
  }
  /** Blueprints without a save: all of them in the category Undefined, in the order of their names, which is where the game puts them. */
  static ungrouped<T extends { name: string }>(blueprints: T[]): Category<T>[] {
    return [{ name: "Undefined", none: true, subcategories: [{ name: "Undefined", blueprints: byName(blueprints) }] }];
  }
  /**
   * Put blueprints in the categories of the save, by their names. A category without one of them is not in the result. A blueprint that the save does not know
   * goes at the end, in the same place where the game puts it.
   */
  group<T extends { name: string }>(blueprints: T[]): Category<T>[] {
    const rest = new Map(blueprints.map((b) => [b.name, b])),
      groups = this.categories.map((c) => ({
        name: c.name,
        none: c.none,
        subcategories: c.subcategories.map((s) => ({
          name: s.name,
          blueprints: s.blueprints.flatMap((n) => {
            const b = rest.get(n);
            return b && rest.delete(n) ? [b] : [];
          }),
        })),
      }));
    if (rest.size) {
      let none = groups.find((c) => c.none);
      if (!none) groups.push((none = { name: "Undefined", none: true, subcategories: [] }));
      if (!none.subcategories.length) none.subcategories.push({ name: none.name, blueprints: [] });
      none.subcategories[0].blueprints.push(...byName(rest.values()));
    }
    return groups.map((c) => ({ ...c, subcategories: c.subcategories.filter((s) => s.blueprints.length) })).filter((c) => c.subcategories.length);
  }
}
