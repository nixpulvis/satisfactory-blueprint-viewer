import { lineThrough } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import type { Model, Vec3 } from "satisfactory-engine/model";

export default function (model: Model, { radius }: { radius: number }) {
  const corners: Vec3[] = [
    [0, 1, 0],
    [20, 1, 0],
    [20, 1, 20],
    [40, 1, 20],
  ];
  const belt = lineThrough("ConveyorBeltMk1", corners, { id: "belt", radius });
  const factory = new Factory({ name: "Belt", buildings: [belt] });
  factory.draw(model);
  return factory.analysis.describe(belt).facts;
}
