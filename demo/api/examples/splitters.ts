import {
  beltLine,
  portsAt,
  splitter,
  type BeltPort,
  type Model,
  type PortLine,
} from "satisfactory-engine/model";

const SMART: BeltPort[] = [
  { way: [-1, 0], out: false },
  { way: [1, 0], out: true, rules: ["overflow"] },
  { way: [0, 1], out: true, rules: ["item"] },
  { way: [0, -1], out: true, rules: ["undefined"] },
];
const PRIORITY: BeltPort[] = [
  { way: [1, 0], out: true },
  { way: [-1, 0], out: false, priority: 2 },
  { way: [0, 1], out: false, priority: 1 },
  { way: [0, -1], out: false, priority: 0 },
];

export default function (model: Model) {
  // The belts say where the ports are. The sides without a belt get their port too.
  // prettier-ignore
  const lines: PortLine[] = [{ path: [[-7, 1, 0], [0, 1, 0]] }, { path: [[0, 1, 0], [7, 1, 0]] }];
  for (const { path } of lines) beltLine(model, model.root, path, { moving: true });
  const ports = portsAt([0, 1, 0], lines, { merges: false });
  splitter(model.root, { ports });
  model.label("Splitter", [0, 2, 0]);

  splitter(model.root, { at: [14, 0, 0], ports: SMART });
  model.label("Smart Splitter", [14, 2, 0]);
  splitter(model.root, { at: [22, 0, 0], ports: PRIORITY });
  model.label("Priority Merger", [22, 2, 0]);
  return ports;
}
