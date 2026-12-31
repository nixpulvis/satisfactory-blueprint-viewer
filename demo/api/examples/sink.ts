import { MATERIALS, box, type Model } from "satisfactory-engine/model";
import { itemName, sinkPoints } from "satisfactory-engine/plan";

const ITEMS = [
  "Desc_IronIngot",
  "Desc_IronPlate",
  "Desc_IronPlateReinforced",
  "Desc_ModularFrame",
  "Desc_ModularFrameHeavy",
];

export default function (model: Model) {
  // The height of each block is on a log scale.
  ITEMS.forEach((item, i) => {
    const points = sinkPoints(item),
      height = 3 * Math.log10(points + 1);
    box(model.root, {
      size: [5, height, 5],
      at: [i * 7, height / 2, 0],
      material: MATERIALS.orange,
      edges: true,
    });
    model.label(itemName(item), [i * 7, height, 0], { sub: `${points} points` });
  });
}
