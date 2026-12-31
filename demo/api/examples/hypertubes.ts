import {
  elevatorShaft,
  elevatorStop,
  hypertube,
  hypertubeEntrance,
  hypertubeJunction,
  hypertubeRegulator,
  ladder,
  type Model,
  type Vec3,
} from "satisfactory-engine/model";

export default function (model: Model) {
  const { root } = model;
  hypertubeEntrance(root, { at: [0, 2, 0] });
  model.label("hypertubeEntrance", [0, 3.4, -1]);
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

  elevatorShaft(root, { at: [22, 0, 6], height: 16 });
  model.label("elevatorShaft", [22, 16, 6]);
  elevatorStop(root, { at: [22, 8, 6] });
  model.label("elevatorStop", [26, 10, 6]);
  ladder(root, { at: [12, 0, 6], height: 8 });
  model.label("ladder", [12, 8, 6]);
}
