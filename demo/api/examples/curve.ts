import { curve, roundedSpline } from "satisfactory-engine/blueprint";
import { MATERIALS, cylinder, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (model: Model, { radius }: { radius: number }) {
  const corners: Vec3[] = [
    [0, 1, 0],
    [20, 1, 0],
    [20, 1, 20],
    [40, 1, 20],
  ];
  const spline = roundedSpline(corners, radius); // the points that the game saves, each with two directions
  model.belt(model.root, curve(spline), { moving: true });
  for (const { at } of spline)
    cylinder(model.root, {
      radius: 0.3,
      height: 3,
      at: [at[0], 1.5, at[2]],
      material: MATERIALS.orange,
    });
  return spline;
}
