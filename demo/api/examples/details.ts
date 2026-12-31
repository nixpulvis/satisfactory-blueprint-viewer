import { Building } from "satisfactory-engine/factory";
import {
  MATERIALS,
  arrow,
  box,
  floorHole,
  liftHead,
  pillarSupport,
  railing,
  ring,
  ruler,
  sign,
  type Model,
} from "satisfactory-engine/model";

export default function (model: Model) {
  const { root } = model;
  const label = (name: string, x: number, y: number, z = 0) =>
    model.label(name, [x, y, z]);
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
    new Building("PipelineJunction_Cross", { at: [35, 1, 10] }),
  ];
  for (const building of buildings) {
    building.draw(model);
    model.label(building.name, building.tip);
  }
  sign(root, { at: [22, 3, 0], width: 6, height: 3, text: "Iron Rods", facing: "z" });
  label("sign", 22, 4.6);
  pillarSupport(root, {
    at: [31, 0, 0],
    height: 6,
    bottomWidth: 4,
    topWidth: 2,
    material: MATERIALS.concrete,
  });
  label("pillarSupport", 31, 6);
  ruler(root, { at: [38, 0], heights: [0, 4, 8] });
  label("ruler", 38, 8);
  ring(root, { at: [46, 2, 0], axis: "z", material: MATERIALS.orange });
  label("ring", 46, 3.5);

  arrow(root, { at: [0, 0, 10], direction: 0 });
  label("arrow", 0, 0, 10);
  floorHole(root, { at: [9, -0.5, 10], joins: "lift" });
  floorHole(root, { at: [14, -0.5, 10], joins: "pipe" });
  floorHole(root, { at: [19, -0.5, 10], joins: "hypertube" });
  label("floorHole", 14, 0, 10);
  liftHead(root, { at: [27, 1, 10], way: [0, 1], end: "bottom" });
  label("liftHead", 27, 2, 10);
  railing(root, { from: [42, 0, 10], to: [52, 0, 10] });
  label("railing", 47, 1.2, 10);
}
