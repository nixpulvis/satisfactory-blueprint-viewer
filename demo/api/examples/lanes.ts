import { drawBlueprint, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import { MARK, box, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (
  model: Model,
  blueprint: Blueprint,
  { turned }: { turned: boolean },
) {
  const factory = Factory.fromBlueprint(blueprint);
  const inputs = factory.analysis.lanes.filter(({ port }) => !port.out && port.turns);
  const shown = turned ? factory.withTurnedLanes(inputs) : factory;
  drawBlueprint(model, shown.toBlueprint());
  const { lanes } = shown.analysis;
  for (const { port, at, next } of lanes) {
    model.label(port.out ? "Output" : "Input", at, { lane: true, out: port.out });
    if (!next) continue;
    model.label("next", next); // here the lane goes on to the next copy
    box(model.root, {
      size: at.map((v, i) => Math.abs(v - next[i]) + 2.2) as Vec3,
      at: at.map((v, i) => (v + next[i]) / 2) as Vec3,
      material: MARK.chosen,
    });
  }
  return lanes.map(({ port, lines, joints }) => ({
    out: port.out,
    belts: lines.size,
    joints: joints.size,
  }));
}
