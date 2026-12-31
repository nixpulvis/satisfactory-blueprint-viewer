import type { Factory } from "satisfactory-engine/factory";
import { branches, type Model } from "satisfactory-engine/model";
import { Stack } from "satisfactory-engine/plan";

export default function (
  model: Model,
  factory: Factory,
  { floors, inside }: { floors: number; inside: boolean },
) {
  const { analysis } = factory,
    { piece, lanes, through: ways } = analysis,
    ports = piece.ports.map((port) => ({
      ...port,
      through: inside ? ways.get(port.id) : undefined,
    })),
    stack = new Stack({ ...piece, ports }, { copies: floors, floors });

  // through says where a pipe can go straight on to the next row or floor.
  for (let i = 0; i < floors; i++) {
    // The direction of the fluid in each pipe. It can be another one than in one copy alone.
    const runs = new Map(
      lanes.flatMap((lane) => {
        const taps = stack.taps(
          ports.find((p) => p.id === lane.port.id)!,
          i,
        );
        return lane.port.pipe && taps.length
          ? [...(analysis.pipeRuns(lane, taps) ?? [])]
          : [];
      }),
    );
    factory.drawCopy(model, {
      at: stack.toWorld([0, 0, 0], stack.spot(i)),
      runs: (pipe) => runs.get(pipe.id),
    });
  }
  for (const { port, ...feed } of stack.feeds)
    branches(model, model.root, {
      ...feed,
      pipe: port.pipe,
      merges: port.out,
      arrows: true,
    });
  return Object.fromEntries(ways);
}
