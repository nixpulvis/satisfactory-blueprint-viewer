import {
  drawBlueprint,
  markOf,
  upgraded,
  type Blueprint,
} from "satisfactory-engine/blueprint";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, blueprint: Blueprint, { mark }: { mark: number }) {
  const belts = blueprint.buildings.filter((b) => /^Conveyor(Belt|Lift)/.test(b.type));
  const faster = upgraded(blueprint, new Map(belts.map((b) => [b.id, mark])));
  drawBlueprint(model, faster);
  return {
    before: markOf(belts[0]),
    after: markOf(faster.buildings.find((b) => b.id === belts[0].id)!),
  };
}
