import { Building, Factory, Machine } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";
import { Recipe } from "satisfactory-engine/plan";

export default function (model: Model, { copies }: { copies: number }) {
  // The middle of the row is the middle of the designer.
  const buildings = Array.from({ length: copies }, (_, i) => {
    const x = 8 * i - 4 * (copies - 1);
    return [
      new Building("Foundation_8x1_01", { at: [x, 0.5, 0] }),
      new Machine("SmelterMk1", {
        at: [x, 1, 0],
        recipe: Recipe.of("Recipe_IngotCopper"),
        clock: 1.5,
      }),
    ];
  }).flat();
  const factory = new Factory({ name: "Copper", description: "Made in code", buildings });
  const { sbp, sbpcfg } = factory.writeBlueprint({ designer: "Mk.1" }); // the two files for the game

  const again = Factory.readBlueprint("Copper", sbp.buffer, sbpcfg.buffer);
  again.draw(model);
  return {
    sbp: `${sbp.length} bytes`,
    sbpcfg: `${sbpcfg.length} bytes`,
    cost: again.cost.map(([item, count]) => `${count} ${item.name}`),
  };
}
