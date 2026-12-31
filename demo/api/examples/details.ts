import { Beam, Building, Sign } from "satisfactory-engine/factory";
import {
  MATERIALS,
  arrow,
  box,
  person,
  ring,
  ruler,
  type Model,
} from "satisfactory-engine/model";
import { itemName } from "satisfactory-engine/plan";

export default function (model: Model) {
  const { root } = model;
  box(root, {
    size: [64, 1, 24],
    at: [24, -0.5, 4],
    material: MATERIALS.slab,
    edges: true,
  });
  const buildings = [
    new Building("StreetLight", { at: [-4, 0, 0] }),
    new Building("FloodlightWall", { at: [6, 9, 0], turns: -1 }),
    new Building("LargeFan", { at: [14, 2, 0], turns: -1 }),
    new Sign({ size: "Large", at: [24, 3, 0], turns: 2, text: "Iron Rods" }),
    new Building("PillarBase", { at: [36, 2, 0] }),
    // A floor hole is in the middle of its floor, and height is how thick that is.
    new Building("FoundationPassthrough_Lift", { at: [9, -0.5, 10], height: 1 }),
    new Building("FoundationPassthrough_Pipe", { at: [14, -0.5, 10], height: 1 }),
    new Building("FoundationPassthrough_Hypertube", { at: [19, -0.5, 10], height: 1 }),
    new Building("Railing_01", { at: [27, 0, 10], turns: 1 }),
    new Beam([33, 0.5, 10], [40, 4, 10], { type: "Beam_Painted" }),
  ];
  for (const building of buildings) {
    building.draw(model);
    model.label(building.name, building.tip);
  }
  // What nobody builds: these explain a model.
  const label = (name: string, x: number, y: number, z = 0) =>
    model.label(name, [x, y, z]);
  ruler(root, { at: [46, 0], heights: [0, 4, 8] });
  label("ruler", 46, 8);
  person(root, { at: [50, 0, 0] });
  label("person", 50, 1.8);
  ring(root, { at: [46, 2, 10], axis: "z", material: MATERIALS.orange });
  label("ring", 46, 3.5, 10);
  arrow(root, { at: [0, 0, 10], direction: 0 });
  label("arrow", 0, 0, 10);

  // Each building knows its cost, and the power that it needs in MW.
  return Object.fromEntries(
    buildings.map(({ name, cost = [], consumption }) => [
      name,
      { cost: cost.map(([item, n]) => `${n} ${itemName(item)}`).join(", "), consumption },
    ]),
  );
}
