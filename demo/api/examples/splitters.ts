import {
  Merger,
  PriorityMerger,
  ProgrammableSplitter,
  SmartSplitter,
  Splitter,
} from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";
import { Item } from "satisfactory-engine/plan";

export default function (model: Model, { turns }: { turns: number }) {
  const buildings = [
    new Splitter({ at: [0, 1, 0], turns }),
    new Merger({ at: [6, 1, 0], turns }),
    // What is not here is as in a new one: all through the center.
    new SmartSplitter({
      at: [12, 1, 0],
      turns,
      left: Item.of("Desc_IronPlate"),
      right: "overflow",
    }),
    new ProgrammableSplitter({
      at: [18, 1, 0],
      turns,
      left: [Item.of("Desc_Wire"), Item.of("Desc_Cable")],
      right: ["undefined", "overflow"],
    }),
    new PriorityMerger({ at: [24, 1, 0], turns, center: "high", left: "medium" }),
  ];
  for (const building of buildings) {
    building.draw(model);
    model.label(building.name, building.tip);
  }
}
