import { Machine } from "satisfactory-engine/factory";
import { merge, repeat, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (model: Model, { count }: { count: number }) {
  const shape = new Machine("ConstructorMk1").draw(model); // the first one
  let before = 0;
  shape.traverse(() => before++);
  merge(shape); // one part for each material

  const side = Math.ceil(Math.sqrt(count)),
    places = Array.from({ length: count }, (_, i): Vec3 => [
      (i % side) * 10,
      0,
      Math.floor(i / side) * 12,
    ]);
  repeat(model.root, shape, places.slice(1));
  return {
    "parts of one": before,
    "after merge": shape.children.length,
    "after repeat": model.root.children.length - 1,
  };
}
