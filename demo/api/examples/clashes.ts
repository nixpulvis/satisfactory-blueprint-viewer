import { Belt, Pipe } from "satisfactory-engine/factory";
import { MARK, box, type Model, type Vec3 } from "satisfactory-engine/model";
import { clashes } from "satisfactory-engine/plan";

export default function (model: Model, { height }: { height: number }) {
  // prettier-ignore
  const belts: Vec3[][] = [
    [[-12, 2, 0], [12, 2, 0]],
    [[0, height, -12], [0, height, 12]],
  ];
  // prettier-ignore
  const pipe: Vec3[] = [[-12, 2, 6], [12, 2, 6]];
  for (const belt of belts) new Belt(belt).draw(model);
  new Pipe(pipe).draw(model);
  const found = clashes({ belts, pipes: [pipe] });
  for (const { what, at } of found) {
    box(model.root, { size: [3, 3, 3], at, material: MARK.chosen });
    model.label(what, at, { color: "#e0452f" });
  }
  return found;
}
