import { Belt, Machine } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  { x, y, turns, to }: { x: number; y: number; turns: number; to: "input" | "point" },
) {
  const smelter = new Machine("SmelterMk1");
  const constructor = new Machine("ConstructorMk1", { at: [x, y, 24], turns });
  const [output] = smelter.outputs;
  const [input] = constructor.inputs;
  const belt = new Belt(output, to === "input" ? input : [x, y + 1, 12]);

  for (const building of [smelter, constructor, belt]) building.draw(model);
  for (const { name, tip } of [smelter, constructor]) model.label(name, tip);
  model.label("outputs[0]", output.at, { lane: true, out: true });
  model.label("inputs[0]", input.at, { lane: true, out: false });
  return { cost: belt.cost?.map(([item, count]) => `${count} ${item.name}`).join(", ") };
}
