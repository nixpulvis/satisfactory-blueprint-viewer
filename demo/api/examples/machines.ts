import {
  machine,
  machineTip,
  type Machine,
  type MachineKind,
  type Model,
} from "satisfactory-engine/model";

const SIZES: [kind: MachineKind, width: number, length: number, height: number][] = [
  ["smelter", 5, 10, 8.5],
  ["constructor", 8, 10, 8.5],
  ["foundry", 10, 10, 9],
  ["assembler", 9, 16, 11],
  ["manufacturer", 18, 20, 12],
  ["blender", 18, 16, 15],
  ["refinery", 10, 22, 30],
];

export default function (model: Model) {
  let x = 0;
  for (const [kind, width, length, height] of SIZES) {
    const m: Machine = { kind, at: [x + width / 2, 0, 0], width, length, height };
    machine(model.root, m);
    model.label(kind, machineTip(m)); // the place on the machine where a label points
    x += width + 4;
  }
}
