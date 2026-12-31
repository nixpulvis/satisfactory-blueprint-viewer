import { Belt, Machine } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";
import { number, type Item } from "satisfactory-engine/plan";

export default function (
  model: Model,
  { recipe, clock, somersloops }: { recipe: string; clock: number; somersloops: number },
) {
  const assembler = new Machine("AssemblerMk1", { recipe, clock, somersloops });
  assembler.draw(model);
  const side = (list: [item: Item, perMinute: number][], z: number, out: boolean) =>
    list.forEach(([item, rate], i) => {
      const x = (i - (list.length - 1) / 2) * 5;
      const [from, to] = out ? [z, z + 10] : [z - 10, z];
      // prettier-ignore
      new Belt([[x, 1, from], [x, 1, to]]).draw(model);
      model.label(item.name, [x, 1, z + (out ? 9 : -9)], {
        sub: item.rateText(rate),
        lane: true,
        out,
      });
    });
  side(assembler.rates.in, -8, false);
  side(assembler.rates.out, 8, true);
  return {
    power: `${number(assembler.consumption)} MW`,
    powerShards: assembler.powerShards,
    somersloopSlots: assembler.somersloopSlots,
  };
}
