import { junctionsOf, type Model, type Vec3 } from "satisfactory-engine/model";

export default function (model: Model, { mark }: { mark: number }) {
  // prettier-ignore
  const pipes: Vec3[][] = [
    [[0, 1, 0], [30, 1, 0]],
    [[10, 1, 0], [10, 1, 12], [0, 1, 12]],
    [[20, 1, 0], [20, 9, 0], [20, 9, 12]],
  ];
  model.pipes(model.root, pipes, { mark, arrows: true });
  const junctions = junctionsOf(pipes); // the model draws a junction at each of these
  for (const at of junctions) model.label("junction", at);
  return junctions;
}
