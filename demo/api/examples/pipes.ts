import { Building, Pipe } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, { mark }: { mark: number }) {
  // prettier-ignore
  const pipes = [
    new Pipe([[0, 1, 0], [9, 1, 0]], { mark }),
    new Pipe([[11, 1, 0], [30, 1, 0]], { mark }),
    new Pipe([[10, 1, 1], [10, 1, 12], [20, 1, 12], [20, 9, 12]], { mark, radius: 3 }),
  ];
  // Pipes part here. Each opening is 1 m from its middle.
  const junction = new Building("PipelineJunction_Cross", { at: [10, 1, 0] });
  for (const building of [...pipes, junction]) building.draw(model);
  model.label(junction.name, junction.tip);
  model.label(pipes[1].name, [22, 1, 0], { sub: `${pipes[1].speed} m³/min` });
}
