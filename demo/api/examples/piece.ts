import type { Factory } from "satisfactory-engine/factory";
import { frame, type Model, type Vec3 } from "satisfactory-engine/model";
import { Item } from "satisfactory-engine/plan";

export default function (model: Model, factory: Factory) {
  factory.draw(model);
  const { ports, net, piece } = factory.analysis,
    { min, max } = piece;
  for (const { at, out, items } of ports)
    model.label(out ? "Output" : "Input", at, {
      sub: items.map((key) => Item.of(key).name).join(" or "),
      lane: true,
      out,
    });
  frame(model.root, {
    size: max.map((v, i) => v - min[i]) as Vec3,
    at: max.map((v, i) => (v + min[i]) / 2) as Vec3,
  });
  return Object.fromEntries([...net].map(([item, rate]) => [item.name, rate])); // in a minute: above 0 it makes the item, and below 0 it needs it
}
