import { Belt, Factory, Pipe } from "satisfactory-engine/factory";
import { MARK, box, type Model } from "satisfactory-engine/model";

export default function (model: Model, { height }: { height: number }) {
  const buildings = [
    new Belt([-12, 2, 0], [12, 2, 0]),
    new Belt([0, height, -12], [0, height, 12]),
    new Pipe([-12, 2, 6], [12, 2, 6]),
  ];
  const factory = new Factory({ buildings });
  factory.draw(model);
  const { clashes } = factory.analysis;
  for (const { what, at } of clashes) {
    box(model.root, { size: [3, 3, 3], at, material: MARK.chosen });
    model.label(what, at, { color: "#e0452f" });
  }
  return clashes;
}
