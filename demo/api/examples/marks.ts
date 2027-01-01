import { Belt, Pipe, type Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, factory: Factory, { mark }: { mark: number }) {
  const faster = factory.withMarks((line) => !(line instanceof Pipe) && mark);
  faster.draw(model);
  const markIn = ({ buildings }: Factory) =>
    buildings.find((b) => b instanceof Belt)!.mark;
  return { before: markIn(factory), after: markIn(faster) };
}
