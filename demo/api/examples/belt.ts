import { Belt, Lift } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (
  model: Model,
  { mark, height }: { mark: number; height: number },
) {
  // The points are where a belt joins, 1 m above its floor. A corner gets round.
  // prettier-ignore
  const belts = [
    new Belt([[0, 1, 0], [12, 1, 0], [12, 1, 10]], { mark }),
    new Belt([[12, 1 + height, 10], [12, 1 + height, 18], [28, 1 + height, 18]], { mark }),
  ];
  // It opens to the first belt, and its end looks the other way.
  const lift = new Lift({ at: [12, 1, 10], height, turns: 1, endTurns: 2, mark });
  for (const building of [...belts, lift]) building.draw(model);
  model.label(lift.name, lift.tip, { sub: `${lift.speed}/min` });
}
