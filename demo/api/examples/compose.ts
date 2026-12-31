import { drawBlueprint, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory, type DesignerName } from "satisfactory-engine/factory";
import { MARK, box, type Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  blueprint: Blueprint,
  { copies, designer }: { copies: number; designer: DesignerName },
) {
  const rods = Factory.fromBlueprint(blueprint),
    { min, max } = rods.analysis.piece,
    width = max[0] - min[0];
  let row = new Factory({ name: "Many Iron Rods" });
  for (let i = 0; i < copies; i++)
    row = row.add({
      id: `copy ${i + 1}`,
      factory: rods,
      at: [(i - copies / 2) * width - min[0], 0, 0], // the belts of the copies meet, so they join
    });

  drawBlueprint(model, row.toBlueprint()); // any size
  const outside = row.outside(designer);
  for (const { position } of outside)
    box(model.root, { size: [2.6, 2.6, 2.6], at: position, material: MARK.chosen });
  // row.toFiles({ designer }) makes the files for the game, and throws an error if it does not fit.
  return {
    net: row.analysis.net,
    openings: row.analysis.ports.length,
    "does not fit": outside.length,
  };
}
