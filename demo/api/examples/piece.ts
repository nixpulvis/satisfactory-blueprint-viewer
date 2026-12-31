import { drawBlueprint, type Blueprint } from "satisfactory-engine/blueprint";
import { frame, type Model, type Vec3 } from "satisfactory-engine/model";
import { itemName, pieceOf } from "satisfactory-engine/plan";

export default function (model: Model, blueprint: Blueprint) {
  drawBlueprint(model, blueprint);
  const { ports, net, min, max } = pieceOf(blueprint);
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
