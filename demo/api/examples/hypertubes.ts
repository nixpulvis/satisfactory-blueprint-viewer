import { Building } from "satisfactory-engine/factory";
import {
  hypertube,
  hypertubeJunction,
  hypertubeRegulator,
  type Model,
  type Vec3,
} from "satisfactory-engine/model";

export default function (model: Model) {
  const { root } = model;
  // prettier-ignore
  const way: Vec3[] = [[0, 2, 0.7], [0, 2, 18], [0, 14, 30], [22, 14, 30]];
  hypertube(root, { points: way });
  model.rider(root, way);
  model.label("hypertube", [0, 9, 24]);
  hypertubeRegulator(root, { at: [12, 14, 30], axis: "x" });
  model.label("hypertubeRegulator", [12, 15.4, 30]);
  // One opening is toward the tube.
  hypertubeJunction(root, {
    at: [24, 14, 30],
    openings: [
      [-1, 0, 0],
      [1, 0, 0],
      [0, 0, -1],
    ],
  });
  model.label("hypertubeJunction", [24, 15.2, 30]);

  const buildings = [
    new Building("PipeHyperStart", { at: [0, 2, 0] }),
    new Building("Elevator", { at: [22, 0, 6], length: 16 }),
    new Building("ElevatorFloorStop", { at: [22, 8, 6] }),
    new Building("Ladder", { at: [12, 0, 6], length: 8 }),
  ];
  for (const building of buildings) {
    building.draw(model);
    model.label(building.name, building.tip);
  }
}
