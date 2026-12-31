import { Building, Machine, PowerLine } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model) {
  const generator = new Machine("GeneratorFuel", { at: [22, 0, 0] }),
    miner = new Machine("MinerMk2", { at: [70, 0, 0] }),
    poles = [
      new Building("PowerPoleMk1", { at: [8, 0, 18] }),
      new Building("PowerPoleMk2", { at: [35, 0, 18] }),
      new Building("PowerPoleMk3", { at: [62, 0, 18] }),
    ],
    buildings = [
      new Machine("GeneratorCoal"),
      generator,
      new Machine("WaterPump", { at: [50, 0, -4] }),
      miner,
      ...poles,
    ];
  // A power line finds the connectors of its two buildings.
  const lines = [
    new PowerLine(poles[0], poles[1]),
    new PowerLine(poles[1], poles[2]),
    new PowerLine(generator, poles[1]),
    new PowerLine(poles[2], miner),
  ];
  for (const building of [...buildings, ...lines]) building.draw(model);
  for (const { name, tip } of buildings) model.label(name, tip);
}
