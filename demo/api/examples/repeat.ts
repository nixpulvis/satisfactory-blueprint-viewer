import {
  machine,
  merge,
  repeat,
  turned,
  type Model,
  type Vec3,
} from "satisfactory-engine/model";

export default function (model: Model, { count }: { count: number }) {
  const shape = turned(model.root); // the first one
  machine(shape, {
    kind: "constructor",
    at: [0, 0, 0],
    width: 8,
    length: 10,
    height: 8.5,
  });
  const before = shape.children.length;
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
