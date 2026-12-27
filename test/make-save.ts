// Makes a small save file with only a header and the groups of the blueprints, in the form of each game version. A real save has
// the account ids of the players, thus the tests do not use one.
import { SatisfactorySaveHeader, SaveWriter } from "@etothepii/satisfactory-file-parser";
import { deflate } from "pako";

export type Groups = [category: string, icon: number, priority: number, subcategories: [name: string, priority: number, blueprints: string[]][]][];

const int = (n: number) => [...new Uint8Array(Int32Array.of(n).buffer)],
  float = (n: number) => [...new Uint8Array(Float32Array.of(n).buffer)],
  // A text with other characters has two bytes for each.
  text = (s: string) =>
    /^[\x20-\x7e]*$/.test(s)
      ? [...int(s.length + 1), ...new TextEncoder().encode(s + "\0")]
      : [...int(-s.length - 1), ...new Uint8Array(Uint16Array.from(s + "\0", (c) => c.charCodeAt(0)).buffer)];

export function makeSave(session: string, saved: Date, groups: Groups, version: "1.1" | "1.2", partSize = 200): ArrayBuffer {
  const old = version === "1.1";
  const one = (name: string, type: string, value: number[]) => [...text(name), ...text(type), ...int(old ? value.length : 0), ...int(old ? 0 : value.length), 0, ...value];
  const list = (name: string, tree: string[], entries: number[][]) => {
    const value = [...int(entries.length), ...entries.flat()];
    return old
      ? [...text(name), ...text("ArrayProperty"), ...int(value.length), ...int(0), ...text(tree[0]), 0, ...value]
      : [...text(name), ...text("ArrayProperty"), ...tree.flatMap((t) => [...int(1), ...text(t)]), ...int(0), ...int(value.length), 0, ...value];
  };
  const struct = (type: string) => ["StructProperty", type, "/Script/FactoryGame"],
    end = text("None");
  const body = Uint8Array.from([
    ...Array(500).fill(7),
    ...list(
      "mBlueprintCategoryRecords",
      struct("BlueprintCategoryRecord"),
      groups.map(([name, icon, priority, subs]) => [
        ...one("CategoryName", "StrProperty", text(name)),
        ...one("IconID", "IntProperty", int(icon)),
        ...one("MenuPriority", "FloatProperty", float(priority)),
        ...list(
          "SubCategoryRecords",
          struct("BlueprintSubCategoryRecord"),
          subs.map(([name, priority, blueprints]) => [
            ...one("SubCategoryName", "StrProperty", text(name)),
            ...one("MenuPriority", "FloatProperty", float(priority)),
            ...list("BlueprintNames", ["StrProperty"], blueprints.map(text)),
            ...end,
          ]),
        ),
        ...end,
      ]),
    ),
    ...Array(300).fill(7),
  ]);

  const writer = new SaveWriter();
  SatisfactorySaveHeader.Serialize(writer, {
    saveHeaderType: 13,
    saveVersion: old ? 51 : 60,
    buildVersion: 400000,
    mapName: "Persistent_Level",
    mapOptions: "",
    sessionName: session,
    playDurationSeconds: 60,
    saveDateTime: String(saved.getTime()),
    sessionVisibility: 0,
    fEditorObjectVersion: 40,
    rawModMetadataString: "",
    isModdedSave: 0,
    saveIdentifier: "test",
    partitionEnabledFlag: true,
    consistencyHashBytes: { isValid: false },
    creativeModeEnabled: false,
  } as unknown as SatisfactorySaveHeader);
  const out = [...new Uint8Array(writer.endWriting())];
  // Small parts, so that the list goes over the edges of them.
  for (let at = 0; at < body.length; at += partSize) {
    const part = body.subarray(at, at + partSize),
      small = deflate(part),
      sizes = [...int(small.length), ...int(0), ...int(part.length), ...int(0)];
    out.push(...int(0x9e2a83c1 | 0), ...int(0x22222222), ...int(131072), ...int(0), 3, ...sizes, ...sizes, ...small);
  }
  return Uint8Array.from(out).buffer;
}
