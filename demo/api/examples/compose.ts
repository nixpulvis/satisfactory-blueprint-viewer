import { Factory, type DesignerName } from "satisfactory-engine/factory";
import { MARK, box, type Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  rods: Factory,
  { copies, designer }: { copies: number; designer: DesignerName },
) {
  const { space, size } = rods;
  let row = new Factory({ name: "Many Iron Rods" });
  for (let i = 0; i < copies; i++)
    row = row.add({
      id: `copy ${i + 1}`,
      factory: rods,
      at: [(i - copies / 2) * size.width - space.min[0], 0, 0], // the belts of the copies meet, so they join
    });

  row.draw(model); // any size
  const outside = row.outside(designer);
  for (const { position } of outside)
    box(model.root, { size: [2.6, 2.6, 2.6], at: position, material: MARK.chosen });
  // row.writeBlueprint({ designer }) makes the files for the game, and throws an error if it does not fit.
  return {
    net: Object.fromEntries(
      [...row.analysis.net].map(([item, rate]) => [item.name, rate]),
    ),
    openings: row.ports.length,
    "does not fit": outside.length,
  };
}
