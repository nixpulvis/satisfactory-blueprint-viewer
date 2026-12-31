import { markOf } from "satisfactory-engine/blueprint";
import type { Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, factory: Factory, { mark }: { mark: number }) {
  const belts = factory.buildings.filter((b) => /^Conveyor(Belt|Lift)/.test(b.type));
  const faster = factory.withMarks(new Map(belts.map((b) => [b.id, mark])));
  faster.draw(model);
  return {
    before: markOf(belts[0]),
    after: markOf(faster.buildings.find((b) => b.id === belts[0].id)!),
  };
}
