// The files that the game saves: blueprints and saves. A Factory reads and writes a blueprint file, and all that is in it belongs to satisfactory-engine/factory.
export { Save, SaveError, type Category, type Group, type Subcategory } from "./categories.js";
export { BlueprintError } from "./read.js";
export { type BlueprintFiles } from "./write.js";
export { fromDrop, fromInput, type Added } from "./files.js";
