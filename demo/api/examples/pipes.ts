import { Building, Extractor, Generator, Pipe } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, { mark }: { mark: number }) {
  const pump = new Extractor("WaterPump", { turns: 2 });
  const generators = [-1, 1].map(
    (side) => new Generator("GeneratorCoal", { at: [side * 14, 0, 46], turns: 2 }),
  );
  // Pipes part here.
  const junction = new Building("PipelineJunction_Cross", { at: [0, 2, 22] });
  const pipes = [
    new Pipe(pump.outputs[0], junction, { mark }),
    ...generators.map((generator) => new Pipe(junction, generator, { mark })),
  ];
  const buildings = [pump, junction, ...generators];
  for (const building of [...buildings, ...pipes]) building.draw(model);
  for (const { name, tip } of buildings) model.label(name, tip);
  return { speed: `${pipes[0].speed} m³/min` };
}
