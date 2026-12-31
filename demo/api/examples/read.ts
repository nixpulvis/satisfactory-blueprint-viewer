import type { Layer } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

/** file is the content of a .sbp file, such as from file.arrayBuffer(). */
export default function (
  model: Model,
  file: ArrayBuffer,
  { layer }: { layer: Layer | "all" },
) {
  const factory = Factory.read("Reinforced Iron Plates", file);
  const drawn = factory.draw(model);
  if (layer !== "all")
    for (const [name, group] of Object.entries(drawn.layers))
      group.visible = name === layer;
  return factory
    .countBuildings()
    .filter((kind) => layer === "all" || kind.layer === layer)
    .map((kind) => `${kind.count} × ${kind.name}`);
}
