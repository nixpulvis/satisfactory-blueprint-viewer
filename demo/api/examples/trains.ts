import { Building, Railway } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model) {
  // A platform is 16 m long and has its own track.
  const buildings = [
    new Building("TrainStation"),
    new Building("TrainDockingStation", { at: [-16, 0, 0] }),
    new Building("TrainDockingStationLiquid", { at: [-32, 0, 0] }),
    // prettier-ignore
    new Railway([[8, 0, 0], [40, 0, 0], [64, 0, 24]], { radius: 24 }),
    new Building("Locomotive", { at: [34, 0.4, 0] }),
    new Building("FreightWagon", { at: [18, 0.4, 0] }),
    new Building("RailroadPathSignal", { at: [44, 0, 0] }),
  ];
  for (const building of buildings) {
    building.draw(model);
    model.label(building.name, building.tip);
  }
}
