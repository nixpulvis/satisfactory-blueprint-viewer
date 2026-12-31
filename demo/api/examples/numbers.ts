import { drawBlueprint, type Blueprint } from "satisfactory-engine/blueprint";
import type { Model } from "satisfactory-engine/model";
import { canSet, numbersOf, platesOf, withSettings } from "satisfactory-engine/plan";

export default function (
  model: Model,
  blueprint: Blueprint,
  { clock }: { clock: number },
) {
  // The constructor for the Iron Rods gets another clock speed.
  const rods = blueprint.buildings.find(
    (b) => canSet(b) && b.recipeClass === "Recipe_IronRod",
  )!;
  const changed = withSettings(blueprint, new Map([[rods.id, { clock }]]));
  drawBlueprint(model, changed);

  const numbers = numbersOf(changed);
  for (const { lines, at, size, rank, wrong } of platesOf(changed, numbers))
    model.label(lines[0], at, {
      sub: lines.slice(1).join("\n"),
      color: wrong ? "#e0452f" : undefined,
      stamp: { size, n: 1, rank },
      dark: rank > 0,
    });
  return { net: numbers.piece.net, power: numbers.power, notes: numbers.notes };
}
