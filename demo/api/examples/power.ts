import { Building, Extractor, Generator, PowerLine } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model) {
  const [coal, fuel, pump, miner] = [
    new Generator("GeneratorCoal"),
    new Generator("GeneratorFuel", { at: [22, 0, 0] }),
    new Extractor("WaterPump", { at: [50, 0, -4] }),
    new Extractor("MinerMk2", { at: [70, 0, 0] }),
  ];
  const [mk1, mk2, mk3] = [
    new Building("PowerPoleMk1", { at: [8, 0, 18] }),
    new Building("PowerPoleMk2", { at: [35, 0, 18] }),
    new Building("PowerPoleMk3", { at: [62, 0, 18] }),
  ];
  // A power line finds the connectors of its two buildings.
  const lines = [
    new PowerLine(mk1, mk2),
    new PowerLine(mk2, mk3),
    new PowerLine(coal, mk1),
    new PowerLine(fuel, mk2),
    new PowerLine(pump, mk3),
    new PowerLine(miner, mk3),
  ];
  const buildings = [coal, fuel, pump, miner, mk1, mk2, mk3];
  for (const building of [...buildings, ...lines]) building.draw(model);
  for (const { name, tip } of buildings) model.label(name, tip);
}
