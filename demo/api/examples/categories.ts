import { Save } from "satisfactory-engine/blueprint";

/** file is the content of a .sav file. */
export default function (file: ArrayBuffer) {
  const save = Save.read(file);
  const blueprints = ["Floors", "Logic", "Storage"].map((name) => ({ name }));
  return { session: save.session, groups: save.group(blueprints) };
}
