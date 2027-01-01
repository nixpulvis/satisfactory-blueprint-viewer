import type { Factory } from "satisfactory-engine/factory";
import { frame, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (model: Model, factory: Factory) {
  factory.draw(model);
  for (const { at, out, items } of factory.ports)
    model.label(out ? "Output" : "Input", at, {
      sub: items.map((item) => item.name).join(" or "),
      lane: true,
      out,
    });
  const { min, max } = factory.space;
  frame(model.root, {
    size: max.map((v, i) => v - min[i]) as Vec3,
    at: max.map((v, i) => (v + min[i]) / 2) as Vec3,
  });
  const { net } = factory.analysis;
  return Object.fromEntries([...net].map(([item, rate]) => [item.name, rate])); // in a minute: above 0 it makes the item, and below 0 it needs it
}
