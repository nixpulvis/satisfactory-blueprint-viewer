import {
  railway,
  trainCar,
  trainPlatform,
  trainSignal,
  type Model,
} from "satisfactory-engine/model";

export default function (model: Model) {
  const { root } = model;
  // A platform is 16 m long and has its own track.
  (["station", "item", "fluid"] as const).forEach((kind, i) => {
    trainPlatform(root, { at: [-16 * i, 0, 0], kind });
    model.label(`trainPlatform, ${kind}`, [-16 * i, kind === "station" ? 19 : 13, 0]);
  });
  railway(root, {
    points: [
      [8, 0, 0],
      [56, 0, 0],
    ],
  });
  model.label("railway", [50, 0.4, 0]);
  trainCar(root, { at: [36, 0.4, 0], engine: true });
  model.label("trainCar", [36, 6, 0]);
  trainCar(root, { at: [20, 0.4, 0] });
  trainSignal(root, { at: [48, 0, 0], kind: "path" });
  model.label("trainSignal", [48, 8, 3.4]);
}
