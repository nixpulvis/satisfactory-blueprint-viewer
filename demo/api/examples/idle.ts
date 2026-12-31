import { drawBlueprint, idleBelts, type Blueprint } from "satisfactory-engine/blueprint";
import { MARK, box, type Model } from "satisfactory-engine/model";
import { canSet, withSettings } from "satisfactory-engine/plan";

export default function (
  model: Model,
  blueprint: Blueprint,
  { recipe }: { recipe: string },
) {
  const refineries = blueprint.buildings.filter(canSet);
  const changed = withSettings(
    blueprint,
    new Map(refineries.map((b) => [b.id, { recipe }])),
  );
  drawBlueprint(model, changed); // no item moves on an idle belt
  const idle = idleBelts(changed.buildings);
  for (const { id, position } of changed.buildings)
    if (idle.has(id))
      box(model.root, { size: [2.6, 2.6, 2.6], at: position, material: MARK.chosen });
  return { idle: idle.size };
}
