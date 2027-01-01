import { Building } from "satisfactory-engine/factory";
import { person, type Model } from "satisfactory-engine/model";

export default function (model: Model) {
  const buildings = [
    new Building("CentralStorage"),
    new Building("StorageContainerMk2", { at: [9, 0, 0] }),
    new Building("IndustrialTank", { at: [23, 0, 0] }),
    new Building("ResourceSink", { at: [44, 0, 0], turns: 2 }),
    new Building("TradingPost", { at: [64, 0, 0] }),
    new Building("SpaceElevator", { at: [104, 0, 0] }),
  ];
  for (const building of buildings) {
    building.draw(model);
    model.label(building.name, building.tip);
  }
  person(model.root, { at: [4.5, 0, -8] }); // to see how large they are
  return buildings.map(({ name, size, description }) => ({ name, size, description }));
}
