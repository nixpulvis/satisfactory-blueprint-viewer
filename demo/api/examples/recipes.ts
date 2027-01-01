import { Belt, Machine, type BuildingPort } from "satisfactory-engine/factory";
import type { Model, Vec3 } from "satisfactory-engine/model";
import { Recipe, number, type ItemList } from "satisfactory-engine/plan";

export default function (
  model: Model,
  { recipe, clock, somersloops }: { recipe: string; clock: number; somersloops: number },
) {
  const assembler = new Machine("AssemblerMk1");
  assembler.recipe = Recipe.of(recipe); // one of assembler.recipes
  assembler.clock = clock;
  assembler.somersloops = somersloops;
  assembler.draw(model);

  const { inputs, outputs, rates } = assembler;
  const show = (ports: BuildingPort[], items: ItemList) =>
    items.forEach(([item, perMinute], i) => {
      const { at, way, out } = ports[i];
      const end = at.map((v, k) => v + 10 * way[k]) as Vec3;
      new Belt(out ? [ports[i], end] : [end, ports[i]]).draw(model);
      const sub = item.rateText(perMinute);
      model.label(item.name, end, { sub, lane: true, out });
    });
  show(inputs, rates.in);
  show(outputs, rates.out);
  return {
    power: `${number(assembler.consumption)} MW`,
    powerShards: assembler.powerShards,
    somersloopSlots: assembler.somersloopSlots,
  };
}
