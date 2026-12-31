import {
  groupBlueprints,
  readCategories,
  readSaveInfo,
} from "satisfactory-engine/blueprint";

/** save is the content of a .sav file. */
export default function (save: ArrayBuffer) {
  const { session } = readSaveInfo(save); // the start of the file is enough for this
  const categories = readCategories(save);
  const files = ["Floors", "Logic", "Storage"].map((name) => ({ name }));
  return { session, groups: groupBlueprints(files, categories) };
}
