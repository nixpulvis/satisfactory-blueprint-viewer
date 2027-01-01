import { Stack, type Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  factory: Factory,
  { floors, inside }: { floors: number; inside: boolean },
) {
  // Where a pipe can go straight on to the next row or floor.
  const { through } = factory.analysis;
  const stack = new Stack(factory, {
    copies: floors,
    floors,
    through: inside ? through : undefined,
  });
  stack.draw(model);
  return Object.fromEntries(through);
}
