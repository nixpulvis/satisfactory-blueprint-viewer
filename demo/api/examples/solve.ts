import { drawCopy, type Blueprint } from "satisfactory-engine/blueprint";
import type { Model } from "satisfactory-engine/model";
import {
  copiesOf,
  pieceOf,
  shortfalls,
  solve,
  type Link,
  type Stop,
} from "satisfactory-engine/plan";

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
  blueprints: Blueprint[],
  { rate, limit }: { rate: number; limit: number },
) {
  const stops: Stop[] = blueprints.map((b) => ({
    id: b.name,
    piece: pieceOf(b),
    ...(b.name === "Modular Frames" && { goal: { item: "Desc_ModularFrame", rate } }),
    ...(b.name === "Iron Ingots" && limit && { limit }), // the most copies
  }));
  const solution = solve(stops, LINKS);

  // One row for each blueprint, with as many copies as it needs.
  let z = 0;
  for (const blueprint of blueprints) {
    const { min, max } = pieceOf(blueprint),
      { copies, speed } = copiesOf(solution.runs[blueprint.name]);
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
    shortfalls: shortfalls(stops, LINKS, solution),
  };
}
