import type { Factory } from "satisfactory-engine/factory";
import { MARK, box, type Model } from "satisfactory-engine/model";
import { Recipe } from "satisfactory-engine/plan";

export default function (model: Model, factory: Factory, { recipe }: { recipe: string }) {
  const changed = factory.withSettings(() => ({ recipe: Recipe.of(recipe) })); // all machines
  changed.draw(model); // no item moves on an idle belt
  const { idle } = changed.analysis;
  for (const { id, position } of changed.buildings)
    if (idle.has(id))
      box(model.root, { size: [2.6, 2.6, 2.6], at: position, material: MARK.chosen });
  return { idle: idle.size };
}
