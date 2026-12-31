import { drawBlueprint, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";
import { canSet } from "satisfactory-engine/plan";

export default function (
  model: Model,
  blueprint: Blueprint,
  { clock }: { clock: number },
) {
  // The constructor for the Iron Rods gets another clock speed.
  const rods = blueprint.buildings.find(
    (b) => canSet(b) && b.recipeClass === "Recipe_IronRod",
  )!;
  const changed = Factory.fromBlueprint(blueprint).withSettings(
    new Map([[rods.id, { clock }]]),
  );
  drawBlueprint(model, changed.toBlueprint());

  const { plates, net, power, notes } = changed.analysis;
  for (const { lines, at, size, rank, wrong } of plates)
    model.label(lines[0], at, {
      sub: lines.slice(1).join("\n"),
      color: wrong ? "#e0452f" : undefined,
      stamp: { size, n: 1, rank },
      dark: rank > 0,
    });
  return { net, power, notes };
}
