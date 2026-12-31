import { drawBlueprint, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import { MATERIALS, beam, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (
  model: Model,
  blueprint: Blueprint,
  { kind }: { kind: "belts" | "power" },
) {
  const factory = Factory.fromBlueprint(blueprint),
    network = factory[kind]; // also: factory.pipes
  // Draw only what is in the network.
  const buildings = factory.buildings.filter((b) => network.nodes.has(b.id));
  drawBlueprint(model, factory.with({ buildings }).toBlueprint());

  const above = (id: string): Vec3 => {
    const [x, y, z] = network.nodes.get(id)!.building!.position;
    return [x, y + 11, z];
  };
  for (const { from, to } of network.links)
    beam(model.root, {
      from: above(from),
      to: above(to),
      width: 0.6,
      material: MATERIALS.orange,
    });
  return {
    nodes: network.nodes.size,
    links: network.links.length,
    groups: network.groups.map((nodes) => nodes.length), // for power, each is one grid
  };
}
