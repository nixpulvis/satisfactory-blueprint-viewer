import { Machine } from "satisfactory-engine/factory";
import {
  bar,
  beltMaterial,
  pipeMaterial,
  type Model,
  type Vec3,
} from "satisfactory-engine/model";
import type { Item, MachineType } from "satisfactory-engine/plan";

export default function (model: Model, { type }: { type: MachineType }) {
  const machine = new Machine(type);
  machine.recipe = machine.recipes[0];
  machine.clock = 1.5;
  machine.draw(model);

  model.label(machine.name, machine.tip);
  for (const { at, way, out, pipe, items } of machine.ports) {
    const end = at.map((v, i) => v + 4 * way[i]) as Vec3;
    const material = pipe ? pipeMaterial(1) : beltMaterial(1);
    bar(model.root, { from: at, to: end, width: 0.5, material });
    model.label(out ? "Output" : "Input", end, {
      sub: items.map((item) => item.name).join("\n"),
      lane: true,
      out,
    });
  }
  const rateTexts = (rates: [item: Item, perMinute: number][]) =>
    rates.map(([item, rate]) => `${item.name} ${item.rateText(rate)}`);
  const { rates, size, consumption, powerShards, somersloopSlots, recipes, description } =
    machine;
  return {
    description,
    input: rateTexts(rates.in),
    output: rateTexts(rates.out),
    size,
    consumption, // in MW
    powerShards,
    somersloopSlots,
    recipes: recipes.length,
  };
}
