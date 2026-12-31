import type { Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  factory: Factory,
  { chained }: { chained: boolean },
) {
  const shown = chained ? factory.withChainedPower() : factory;
  const drawn = shown.draw(model);
  return {
    power: shown
      .countBuildings()
      .filter((kind) => kind.layer === "power")
      .map((kind) => `${kind.count} × ${kind.name}`),
    "lines through a building": drawn.crossings().length,
  };
}
