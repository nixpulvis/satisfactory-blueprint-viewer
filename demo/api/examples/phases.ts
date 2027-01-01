import { MAT, box, type Model } from "satisfactory-engine/model";
import { PHASES, itemName, minutesFor } from "satisfactory-engine/plan";

export default function (model: Model, { phase, rate }: { phase: number; rate: number }) {
  const { name, needs } = PHASES[phase - 1],
    // Here, all parts come at the same rate.
    rates = Object.fromEntries(needs.map(([item]) => [item, rate])),
    minutes = minutesFor(PHASES[phase - 1], rates);
  // The highest block is the part that takes the longest.
  needs.forEach(([item, count], i) => {
    const height = (20 * count) / rate / minutes;
    box(model.root, {
      size: [5, height, 5],
      at: [i * 9, height / 2, 0],
      material: MAT.orange,
      edges: true,
    });
    model.label(itemName(item), [i * 9, height, 0], { sub: String(count) });
  });
  model.label(name, [0, 24, 0], { sub: `${(minutes / 60).toFixed(1)} hours` });
}
