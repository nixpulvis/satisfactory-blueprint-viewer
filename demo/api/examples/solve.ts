import type { Model } from "satisfactory-engine/model";
import { Network, type Factory } from "satisfactory-engine/factory";
import type { Link } from "satisfactory-engine/plan";

const LINKS: Link[] = [
  { id: "a", from: "Iron Ingots", to: "Iron Rods", item: "Desc_IronIngot" },
  { id: "b", from: "Iron Ingots", to: "Reinforced Iron Plates", item: "Desc_IronIngot" },
  { id: "c", from: "Iron Rods", to: "Modular Frames", item: "Desc_IronRod" },
  {
    id: "d",
    from: "Reinforced Iron Plates",
    to: "Modular Frames",
    item: "Desc_IronPlateReinforced",
  },
];

export default function (
  model: Model,
  factories: Factory[],
  { rate, limit }: { rate: number; limit: number },
) {
  const network = new Network({
    nodes: factories.map((f) => ({ id: f.name, ...f.analysis.piece })),
    links: LINKS,
  });
  const solution = network.solve({
    nodes: {
      "Modular Frames": { goal: { item: "Desc_ModularFrame", rate } },
      ...(limit && { "Iron Ingots": { limit } }), // the most copies
    },
  });

  // One row for each factory, with as many copies as it needs.
  let z = 0;
  for (const factory of factories) {
    const { min, max } = network.nodes.get(factory.name)!,
      { copies, speed } = solution.copies(factory.name);
    for (let n = 0; n < copies; n++)
      factory.drawCopy(model, {
        at: [n * (max[0] - min[0] + 4), 0, z - min[2]],
      });
    model.label(`${copies} × ${factory.name}`, [0, max[1], z + (max[2] - min[2]) / 2], {
      sub: `${Math.round(speed * 100)}%`,
      stamp: { size: 20, n: 1 },
    });
    z += max[2] - min[2] + 10;
  }
  return {
    runs: solution.runs,
    flows: solution.flows,
    needs: solution.needs["Iron Ingots"],
    shortfalls: solution.shortfalls,
  };
}
