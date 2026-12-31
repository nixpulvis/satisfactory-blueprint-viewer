import { drawBlueprint, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import { MARK, box, type Model, type Vec3 } from "satisfactory-engine/model";
import { turnLanes } from "satisfactory-engine/plan";

export default function (
  model: Model,
  blueprint: Blueprint,
  { turned }: { turned: boolean },
) {
  const lanesOf = (b: Blueprint) => Factory.fromBlueprint(b).analysis.lanes;
  const input = lanesOf(blueprint).filter(({ port }) => !port.out && port.turns);
  const shown = turned ? turnLanes(blueprint, input) : blueprint;
  drawBlueprint(model, shown);
  const lanes = lanesOf(shown);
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
