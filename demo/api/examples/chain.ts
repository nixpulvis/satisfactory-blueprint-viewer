import {
  chainPower,
  countBuildings,
  drawBlueprint,
  type Blueprint,
} from "satisfactory-engine/blueprint";
import type { Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  blueprint: Blueprint,
  { chained }: { chained: boolean },
) {
  const shown = chained ? chainPower(blueprint) : blueprint;
  const drawn = drawBlueprint(model, shown);
  return {
    power: countBuildings(shown)
      .filter((kind) => kind.layer === "power")
      .map((kind) => `${kind.count} × ${kind.name}`),
    "lines through a building": drawn.crossings().length,
  };
}
