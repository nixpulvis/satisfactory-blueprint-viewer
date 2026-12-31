import { beltLine, beltParts, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (
  model: Model,
  { mark, height }: { mark: number; height: number },
) {
  // The points are on the top of the belt.
  const points: Vec3[] = [
    [0, 1, 0],
    [12, 1, 0],
    [12, 1, 10],
    [12, 1 + height, 10],
    [12, 1 + height, 18],
    [28, 1 + height, 18],
  ];
  beltLine(model, model.root, points, { mark, moving: true });
  return beltParts(points).lifts;
}
