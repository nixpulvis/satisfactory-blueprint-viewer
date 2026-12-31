import { drawBlueprint, type Blueprint } from "satisfactory-engine/blueprint";
import { Factory } from "satisfactory-engine/factory";
import { frame, type Model, type Vec3 } from "satisfactory-engine/model";
import { itemName } from "satisfactory-engine/plan";

export default function (model: Model, blueprint: Blueprint) {
  drawBlueprint(model, blueprint);
  const { ports, net, piece } = Factory.fromBlueprint(blueprint).analysis,
    { min, max } = piece;
  for (const { at, out, items } of ports)
    model.label(out ? "Output" : "Input", at, {
      sub: items.map(itemName).join(" or "),
      lane: true,
      out,
    });
  frame(model.root, {
    size: max.map((v, i) => v - min[i]) as Vec3,
    at: max.map((v, i) => (v + min[i]) / 2) as Vec3,
  });
  return net; // in a minute: above 0 it makes the item, and below 0 it needs it
}
