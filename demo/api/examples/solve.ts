import { drawCopy, type Blueprint } from "satisfactory-engine/blueprint";
import type { Model } from "satisfactory-engine/model";
import { Factory, Network, type NetworkLink } from "satisfactory-engine/factory";

const LINKS: NetworkLink[] = [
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
  blueprints: Blueprint[],
  { rate, limit }: { rate: number; limit: number },
) {
  const network = new Network({
    nodes: blueprints.map((b) => ({
      id: b.name,
      ...Factory.fromBlueprint(b).analysis.piece,
    })),
    links: LINKS,
  });
  const solution = network.solve({
    stops: {
      "Modular Frames": { goal: { item: "Desc_ModularFrame", rate } },
      ...(limit && { "Iron Ingots": { limit } }), // the most copies
    },
  });

  // One row for each blueprint, with as many copies as it needs.
  let z = 0;
  for (const blueprint of blueprints) {
    const { min, max } = network.nodes.get(blueprint.name)!,
      { copies, speed } = solution.copies(blueprint.name);
    for (let n = 0; n < copies; n++)
      drawCopy(model, model.root, blueprint, {
        at: [n * (max[0] - min[0] + 4), 0, z - min[2]],
      });
    model.label(`${copies} × ${blueprint.name}`, [0, max[1], z + (max[2] - min[2]) / 2], {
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
