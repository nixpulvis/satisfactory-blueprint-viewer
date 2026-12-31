import { Machine, type Factory } from "satisfactory-engine/factory";
import { MATERIALS, beam, type Model, type Vec3 } from "satisfactory-engine/model";
import { itemName } from "satisfactory-engine/plan";

export default function (model: Model, factory: Factory) {
  const machines = factory.buildings.filter((b) => b instanceof Machine);
  factory.with({ buildings: machines }).draw(model);
  const above = (id: string): Vec3 => {
    const [x, y, z] = factory.buildings.find((b) => b.id === id)!.position;
    return [x, y + 13, z];
  };
  // Belts, splitters and mergers are not in a route.
  const routes = factory.analysis.routes.filter((route) => route.from && route.to);
  for (const { from, to, item } of routes) {
    const [a, b] = [above(from!), above(to!)];
    beam(model.root, { from: a, to: b, width: 0.6, material: MATERIALS.orange });
    model.label(itemName(item), a.map((v, i) => (v + b[i]) / 2) as Vec3);
  }
  return routes.map(({ item }) => itemName(item));
}
