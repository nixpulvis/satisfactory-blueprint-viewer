import { Building, Factory, Machine } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model) {
  const buildings = [
    new Machine("GeneratorCoal"),
    new Machine("GeneratorFuel", { id: "fuel", at: [22, 0, 0] }),
    new Machine("WaterPump", { at: [50, 0, -4] }),
    new Machine("MinerMk2", { id: "miner", at: [70, 0, 0] }),
    new Building("PowerPoleMk1", { id: "Mk.1", at: [8, 0, 18] }),
    new Building("PowerPoleMk2", { id: "Mk.2", at: [35, 0, 18] }),
    new Building("PowerPoleMk3", { id: "Mk.3", at: [62, 0, 18] }),
  ];
  // A power line needs only the ids of its two ends.
  const wires = [
    ["Mk.1", "Mk.2"],
    ["Mk.2", "Mk.3"],
    ["fuel", "Mk.2"],
    ["Mk.3", "miner"],
  ].map(([from, to]) => new Building("PowerLine", { wire: [from, to] }));

  new Factory({ buildings: [...buildings, ...wires] }).draw(model);
  for (const { name, tip } of buildings) model.label(name, tip);
}
