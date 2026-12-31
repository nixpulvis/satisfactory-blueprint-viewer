import { drawCopy, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import {
  MATERIALS,
  beltLine,
  box,
  branches,
  type Model,
} from "satisfactory-engine/model";
import { Stack, markFor, wiringSteps } from "satisfactory-engine/plan";

/** Iron Ingots or Iron Rods per minute for one copy. */
const RATE = 45;
const style = (copies: number) => ({ mark: markFor(RATE * copies), moving: true });

export default function (
  model: Model,
  blueprint: Blueprint,
  options: { copies: number; rows: number; floors: number },
) {
  const { root } = model,
    { piece, lanes } = Factory.fromBlueprint(blueprint).analysis,
    stack = new Stack(piece, options);

  for (let i = 0; i < options.copies; i++)
    drawCopy(model, root, blueprint, {
      at: stack.toWorld([0, 0, 0], stack.spot(i)),
      style(belt) {
        const lane = lanes.find(({ lines }) => lines.has(belt.id));
        return style(lane ? stack.carries(lane.port, i) : 1 / 3); // a lane also carries the items of the copies behind it
      },
    });
  // The belts from copy to copy, and those that go to all rows and floors.
  for (const {
    path: [from, to],
    copies,
  } of stack.joins(lanes))
    beltLine(model, root, [from, to], style(copies));
  for (const { port, ...feed } of stack.feeds)
    branches(model, root, {
      ...feed,
      pipe: port.pipe,
      merges: port.out,
      style: (share) => style(options.copies * share),
    });

  for (const port of piece.ports)
    for (const { at, copies } of stack.gates(port))
      model.label(port.out ? "Output" : "Input", at, {
        sub: `${RATE * copies}/min`,
        lane: true,
        out: port.out,
      });
  const { min, max } = stack.solid;
  for (let floor = 0; floor < stack.floors; floor++)
    box(root, {
      size: [max[0] - min[0], piece.slab, max[2] - min[2]],
      at: [
        (min[0] + max[0]) / 2,
        floor * stack.floorHeight + piece.slab / 2,
        (min[2] + max[2]) / 2,
      ],
      material: MATERIALS.slab,
    });
  return wiringSteps(stack); // how to build the lines in the game
}
