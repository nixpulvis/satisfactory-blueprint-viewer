import {
  connectorsOf,
  drawBlueprint,
  kindOf,
  type Blueprint,
  type Building,
} from "satisfactory-engine/blueprint";
import { MATERIALS, beam, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (model: Model, { type }: { type: string }) {
  const building: Building = {
    id: "one",
    type,
    position: [0, 0, 0],
    rotation: [0, 0, 0, 1],
    scale: [1, 1, 1],
  };
  const blueprint: Blueprint = {
    name: kindOf(type).name,
    description: "",
    designer: [4, 4, 4],
    cost: [],
    buildings: [building],
    gameBuild: 0,
  };
  drawBlueprint(model, blueprint);
  const connectors = connectorsOf(type);
  for (const { name, pipe, at, way } of connectors) {
    const end = at.map((v, i) => v + 4 * way[i]) as Vec3;
    beam(model.root, {
      from: at,
      to: end,
      width: 0.5,
      material: pipe ? MATERIALS.extractor : MATERIALS.orange,
    });
    model.label(name, end);
  }
  return connectors;
}
