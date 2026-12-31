import { placed } from "satisfactory-engine/blueprint";
import { Building, Hypertube } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model) {
  // prettier-ignore
  const tube = new Hypertube(
    [[0, 2, 0.7], [0, 2, 18], [0, 14, 18], [21.5, 14, 18]],
    { radius: 4 },
  );
  const buildings = [
    tube,
    new Building("PipeHyperStart", { at: [0, 2, 0] }),
    // One of its openings is toward the tube.
    new Building("HypertubeTJunction", { at: [24, 14, 18] }),
    new Building("Elevator", { at: [22, 0, 4], height: 16 }),
    new Building("ElevatorFloorStop", { at: [22, 8, 4] }),
    new Building("Ladder", { at: [12, 0, 4], height: 8 }),
  ];
  for (const building of buildings) {
    building.draw(model);
    model.label(building.name, building.tip);
  }
  // The points of the curve are relative to the building.
  model.rider(
    model.root,
    tube.path.map((point) => placed(tube, point)),
  );
}
