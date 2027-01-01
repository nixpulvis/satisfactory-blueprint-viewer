import type { Model } from "satisfactory-engine/model";
import { Network, type Factory, type Link } from "satisfactory-engine/factory";
import { Item } from "satisfactory-engine/plan";

const [ingot, rod, plate, frame] = [
  "Desc_IronIngot",
  "Desc_IronRod",
  "Desc_IronPlateReinforced",
  "Desc_ModularFrame",
].map(Item.of);
const LINKS: Link[] = [
  { id: "a", from: "Iron Ingots", to: "Iron Rods", item: ingot },
  { id: "b", from: "Iron Ingots", to: "Reinforced Iron Plates", item: ingot },
  { id: "c", from: "Iron Rods", to: "Modular Frames", item: rod },
  { id: "d", from: "Reinforced Iron Plates", to: "Modular Frames", item: plate },
];

export default function (
  model: Model,
  factories: Factory[],
  { rate, limit }: { rate: number; limit: number },
) {
  const nodes = factories.map((factory) => ({ id: factory.name, factory }));
  const network = new Network({ nodes, links: LINKS });
  const solution = network.solve({
    nodes: {
      "Modular Frames": { output: { item: frame, rate } },
      ...(limit && { "Iron Ingots": { limit } }), // the most copies
    },
  });

  // One row for each factory, with as many copies as it needs.
  let z = 0;
  for (const factory of factories) {
    const { space, size } = factory;
    const { copies, speed } = solution.copies(factory.name);
    for (let n = 0; n < copies; n++)
      factory.drawCopy(model, {
        at: [n * (size.width + 4), 0, z - space.min[2]],
      });
    model.label(`${copies} × ${factory.name}`, [0, size.height, z + size.length / 2], {
      sub: `${Math.round(speed * 100)}%`,
      stamp: { size: 20, n: 1 },
    });
    z += size.length + 10;
  }
  return {
    runs: solution.runs,
    flows: solution.flows,
    needs: solution.needs["Iron Ingots"],
    shortfalls: solution.shortfalls,
  };
}
