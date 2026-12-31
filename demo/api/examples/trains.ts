import { Building } from "satisfactory-engine/factory";
import { railway, trainCar, type Model } from "satisfactory-engine/model";

export default function (model: Model) {
  const { root } = model;
  // A platform is 16 m long and has its own track.
  const buildings = [
    new Building("TrainStation"),
    new Building("TrainDockingStation", { at: [-16, 0, 0] }),
    new Building("TrainDockingStationLiquid", { at: [-32, 0, 0] }),
    new Building("RailroadPathSignal", { at: [48, 0, 0] }),
  ];
  for (const building of buildings) {
    building.draw(model);
    model.label(building.name, building.tip);
  }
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
}
