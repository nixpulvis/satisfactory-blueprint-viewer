import { Machine } from "satisfactory-engine/factory";
import { MATERIALS, beam, type Model, type Vec3 } from "satisfactory-engine/model";
import { itemName, rateText, type MachineType } from "satisfactory-engine/plan";

export default function (model: Model, { type }: { type: MachineType }) {
  const first = new Machine(type).recipes[0];
  const machine = new Machine(type, { recipe: first, clock: 1.5 });
  machine.draw(model);

  const rates = new Map([...machine.rates.in, ...machine.rates.out]);
  model.label(machine.name, machine.tip);
  for (const { at, way, out, pipe, items } of machine.ports) {
    const end = at.map((v, i) => v + 4 * way[i]) as Vec3;
    const material = pipe ? MATERIALS.extractor : MATERIALS.orange;
    beam(model.root, { from: at, to: end, width: 0.5, material });
    const [item] = items;
    const name =
      items.length > 1 ? "One of the inputs" : item ? itemName(item) : "Not used";
    model.label(name, end, {
      sub: items.length === 1 ? rateText(item, rates.get(item)!) : undefined,
      lane: true,
      out,
    });
  }
  const { size, consumption, powerShards, somersloopSlots, recipes, description } =
    machine;
  return {
    description,
    size,
    consumption, // in MW
    powerShards,
    somersloopSlots,
    recipes: recipes.length,
  };
}
