import type { Model } from "satisfactory-engine/model";
import { BELTS, PIPES, markFor, rateText } from "satisfactory-engine/plan";

export default function (model: Model, { rate }: { rate: number }) {
  const belt = markFor(rate), // 0 if no belt is fast enough
    pipe = markFor(rate, true);
  if (belt)
    model.belt(
      model.root,
      [
        [0, 1, 0],
        [30, 1, 0],
      ],
      { mark: belt, moving: true },
    );
  if (pipe)
    model.pipe(
      model.root,
      [
        [0, 1, 6],
        [30, 1, 6],
      ],
      { mark: pipe, arrows: true },
    );
  model.label(belt ? `Belt Mk.${belt}` : "No belt", [15, 1.7, 0], {
    sub: rateText({ fluid: false }, rate),
  });
  model.label(pipe ? `Pipe Mk.${pipe}` : "No pipe", [15, 1.7, 6], {
    sub: rateText({ fluid: true }, rate),
  });
  return { BELTS, PIPES };
}
