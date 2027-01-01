import { Stack, type Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  factory: Factory,
  options: { copies: number; rows: number; floors: number },
) {
  const stack = new Stack(factory, options);
  stack.draw(model);

  // Where belts from outside join the stack, and how many copies each one serves.
  for (const port of factory.ports)
    for (const { at, copies } of stack.gates(port)) {
      const sub = `for ${copies} ${copies === 1 ? "copy" : "copies"}`;
      model.label(port.out ? "Output" : "Input", at, { sub, lane: true, out: port.out });
    }
  return stack.wiringSteps; // how to build the lines in the game
}
