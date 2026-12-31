import { Belt, Pipe } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";
import { BELTS, PIPES, markFor, rateText } from "satisfactory-engine/plan";

export default function (model: Model, { rate }: { rate: number }) {
  const belt = markFor(rate), // 0 if no belt is fast enough
    pipe = markFor(rate, true);
  // prettier-ignore
  if (belt) new Belt([[0, 1, 0], [30, 1, 0]], { mark: belt }).draw(model);
  // prettier-ignore
  if (pipe) new Pipe([[0, 1, 6], [30, 1, 6]], { mark: pipe }).draw(model);
  model.label(belt ? `Belt Mk.${belt}` : "No belt", [15, 1.7, 0], {
    sub: rateText({ fluid: false }, rate),
  });
  model.label(pipe ? `Pipe Mk.${pipe}` : "No pipe", [15, 1.7, 6], {
    sub: rateText({ fluid: true }, rate),
  });
  return { BELTS, PIPES };
}
