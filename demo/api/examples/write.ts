import type { Building } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import type { Model, Vec3 } from "satisfactory-engine/model";

const building = (
  id: string,
  type: string,
  position: Vec3,
  more: Partial<Building> = {},
): Building => ({
  id,
  type,
  position,
  rotation: [0, 0, 0, 1],
  scale: [1, 1, 1],
  ...more,
});

export default function (model: Model, { copies }: { copies: number }) {
  // The middle of the row is the middle of the designer.
  const buildings = Array.from({ length: copies }, (_, i) => {
    const x = 8 * i - 4 * (copies - 1);
    return [
      building(`floor ${i}`, "Foundation_8x1_01", [x, 0.5, 0]),
      building(`smelter ${i}`, "SmelterMk1", [x, 1, 0], {
        recipeClass: "Recipe_IngotCopper",
        clock: 1.5,
      }),
    ];
  }).flat();
  const factory = new Factory({ name: "Copper", description: "Made in code", buildings });
  const { sbp, sbpcfg } = factory.write({ designer: "Mk.1" }); // the two files for the game

  const again = Factory.read("Copper", sbp.buffer, sbpcfg.buffer);
  again.draw(model);
  return {
    sbp: `${sbp.length} bytes`,
    sbpcfg: `${sbpcfg.length} bytes`,
    cost: again.cost,
  };
}
