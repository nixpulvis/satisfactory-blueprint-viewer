import { MATERIALS, box, type Model } from "satisfactory-engine/model";
import { Phase } from "satisfactory-engine/factory";

export default function (model: Model, { phase, rate }: { phase: number; rate: number }) {
  const { name, needs } = Phase.all[phase - 1];
  // Here, all parts come at the same rate.
  const rates = new Map(needs.map(([item]) => [item, rate]));
  const minutes = Phase.all[phase - 1].minutesFor(rates);
  // The highest block is the part that takes the longest.
  needs.forEach(([item, count], i) => {
    const height = (20 * count) / rate / minutes;
    box(model.root, {
      size: [5, height, 5],
      at: [i * 9, height / 2, 0],
      material: MATERIALS.primary,
      edges: true,
    });
    model.label(item.name, [i * 9, height, 0], { sub: String(count) });
  });
  model.label(name, [0, 24, 0], { sub: `${(minutes / 60).toFixed(1)} hours` });
}
