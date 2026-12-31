import {
  countBuildings,
  drawBlueprint,
  readBlueprint,
  type Layer,
} from "satisfactory-engine/blueprint";
import type { Model } from "satisfactory-engine/model";

/** file is the content of a .sbp file, such as from file.arrayBuffer(). */
export default function (
  model: Model,
  file: ArrayBuffer,
  { layer }: { layer: Layer | "all" },
) {
  const blueprint = readBlueprint("Reinforced Iron Plates", file);
  const drawn = drawBlueprint(model, blueprint);
  if (layer !== "all")
    for (const [name, group] of Object.entries(drawn.layers))
      group.visible = name === layer;
  return countBuildings(blueprint)
    .filter((kind) => layer === "all" || kind.layer === layer)
    .map((kind) => `${kind.count} × ${kind.name}`);
}
