import { MATERIALS, box, type Model } from "satisfactory-engine/model";
import { Item } from "satisfactory-engine/factory";

const ITEMS = [
  "Desc_IronIngot",
  "Desc_IronPlate",
  "Desc_IronPlateReinforced",
  "Desc_ModularFrame",
  "Desc_ModularFrameHeavy",
];

export default function (model: Model) {
  // The height of each block is on a log scale.
  ITEMS.map(Item.of).forEach(({ name, sinkPoints }, i) => {
    const height = 3 * Math.log10(sinkPoints + 1);
    box(model.root, {
      size: [5, height, 5],
      at: [i * 7, height / 2, 0],
      material: MATERIALS.primary,
      edges: true,
    });
    model.label(name, [i * 7, height, 0], { sub: `${sinkPoints} points` });
  });
}
