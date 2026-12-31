import { machine, type Model } from "satisfactory-engine/model";
import {
  RECIPES,
  boostOf,
  powerOf,
  rateText,
  ratesOf,
  itemName,
  number,
  shardsFor,
  somersloopSlots,
} from "satisfactory-engine/plan";

export default function (
  model: Model,
  { recipe, clock, somersloops }: { recipe: string; clock: number; somersloops: number },
) {
  const r = RECIPES[recipe],
    slots = somersloopSlots(r.machine),
    boost = boostOf(r.machine, Math.min(somersloops, slots)),
    rates = ratesOf(r, clock, boost);
  machine(model.root, {
    kind: "assembler",
    at: [0, 0, 0],
    width: 9,
    length: 16,
    height: 11,
  });
  const side = (list: [item: string, perMinute: number][], z: number, out: boolean) =>
    list.forEach(([item, rate], i) => {
      const x = (i - (list.length - 1) / 2) * 5;
      model.belt(
        model.root,
        out
          ? [
              [x, 1, z],
              [x, 1, z + 10],
            ]
          : [
              [x, 1, z - 10],
              [x, 1, z],
            ],
        { moving: true },
      );
      model.label(itemName(item), [x, 1, z + (out ? 9 : -9)], {
        sub: rateText(item, rate),
        lane: true,
        out,
      });
    });
  side(rates.in, -8, false);
  side(rates.out, 8, true);
  return {
    power: `${number(powerOf(r, clock, boost))} MW`,
    shards: shardsFor(clock),
    slots,
    boost,
  };
}
