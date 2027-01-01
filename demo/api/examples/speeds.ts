import { Belt, Pipe, numberFormat } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, { rate }: { rate: number }) {
  const belt = Belt.markFor(rate), // 0 if no belt is fast enough
    pipe = Pipe.markFor(rate);
  // prettier-ignore
  if (belt) new Belt([[0, 1, 0], [30, 1, 0]], { mark: belt }).draw(model);
  // prettier-ignore
  if (pipe) new Pipe([[0, 1, 6], [30, 1, 6]], { mark: pipe }).draw(model);
  model.label(belt ? `Belt Mk.${belt}` : "No belt", [15, 1.7, 0], {
    sub: `${numberFormat(rate)}/min`,
  });
  model.label(pipe ? `Pipe Mk.${pipe}` : "No pipe", [15, 1.7, 6], {
    sub: `${numberFormat(rate)} m³/min`,
  });
  return { belts: Belt.speeds, pipes: Pipe.speeds };
}
