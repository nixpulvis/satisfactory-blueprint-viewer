import { Machine } from "satisfactory-engine/factory";
import {
  bar,
  beltMaterial,
  pipeMaterial,
  type Model,
  type Vec3,
} from "satisfactory-engine/model";
import type { MachineType } from "satisfactory-engine/plan";

export default function (model: Model, { type }: { type: MachineType }) {
  const machine = new Machine(type);
  machine.recipe = machine.recipes[0];
  machine.clock = 1.5;
  machine.draw(model);

  const rates = new Map([...machine.rates.in, ...machine.rates.out]);
  model.label(machine.name, machine.tip);
  for (const { at, way, out, pipe, items } of machine.ports) {
    const end = at.map((v, i) => v + 4 * way[i]) as Vec3;
    const material = pipe ? pipeMaterial(1) : beltMaterial(1);
    bar(model.root, { from: at, to: end, width: 0.5, material });
    const [item] = items;
    const name = items.length > 1 ? "One of the inputs" : (item?.name ?? "Not used");
    model.label(name, end, {
      sub: items.length === 1 ? item.rateText(rates.get(item)!) : undefined,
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
