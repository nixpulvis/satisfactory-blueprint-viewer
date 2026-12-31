import {
  coalGenerator,
  fuelGenerator,
  miner,
  powerPole,
  wallOutlet,
  waterExtractor,
  wire,
  type Model,
  type Vec3,
} from "satisfactory-engine/model";

export default function (model: Model) {
  const { root } = model;
  coalGenerator(root, { at: [0, 0, 0] });
  model.label("coalGenerator", [0, 9, -6]);
  fuelGenerator(root, { at: [22, 0, 0] });
  model.label("fuelGenerator", [22, 11, 0]);
  waterExtractor(root, { at: [50, 0, -4] });
  model.label("waterExtractor", [50, 11, 0]);
  miner(root, { at: [70, 0, 0], mark: 2 });
  model.label("miner", [70, 17, 0]);

  // prettier-ignore
  const poles: Vec3[] = [[8, 7, 16], [35, 7, 16], [62, 7, 16]];
  for (const [x, height, z] of poles) powerPole(root, { at: [x, 0, z], height });
  model.label("powerPole", poles[0]);
  wire(root, { from: poles[0], to: poles[1] });
  wire(root, { from: poles[1], to: poles[2] });
  model.label("wire", [21.5, 5, 16]);
  wallOutlet(root, { at: [70, 5, 9.4], axis: "z" });
  model.label("wallOutlet", [70, 5, 9.4]);
}
