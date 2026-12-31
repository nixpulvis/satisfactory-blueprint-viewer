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

  const { rates } = machine;
  const shown = new Set<object>();
  model.label(machine.name, machine.tip);
  for (const { at, way, out, pipe, items } of machine.ports) {
    const end = at.map((v, i) => v + 4 * way[i]) as Vec3;
    const material = pipe ? pipeMaterial(1) : beltMaterial(1);
    bar(model.root, { from: at, to: end, width: 0.5, material });
    // Each input takes any of its items. Here, each item gets an input of its own.
    const next = (out ? rates.out : rates.in).find(
      (rate) => items.includes(rate[0]) && !shown.has(rate),
    );
    if (next) shown.add(next);
    const [item, perMinute] = next ?? [];
    model.label(item?.name ?? "Not used", end, {
      sub: item?.rateText(perMinute!),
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
