import { Belt, Machine } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  { x, y, turns }: { x: number; y: number; turns: number },
) {
  const smelter = new Machine("SmelterMk1");
  const constructor = new Machine("ConstructorMk1", { at: [x, y, 24], turns });
  const belt = new Belt(smelter, constructor); // it finds its way
  for (const building of [smelter, constructor, belt]) building.draw(model);
  for (const { name, tip } of [smelter, constructor]) model.label(name, tip);
  return { cost: belt.cost?.map(([item, count]) => `${count} ${item.name}`).join(", ") };
}
