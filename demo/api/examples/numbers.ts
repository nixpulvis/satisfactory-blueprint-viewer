import type { Factory } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";

export default function (model: Model, factory: Factory, { clock }: { clock: number }) {
  // The constructor for the Iron Rods gets another clock speed.
  const changed = factory.withSettings(
    (machine) => machine.recipe?.name === "Iron Rod" && { clock },
  );
  changed.draw(model);

  const { net, power, problems } = changed.analysis;
  for (const { lines, at, size, rank, wrong } of changed.layout.plates)
    model.label(lines[0], at, {
      sub: lines.slice(1).join("\n"),
      color: wrong ? "#e0452f" : undefined,
      stamp: { size, n: 1, rank },
      dark: rank > 0,
    });
  return { net, power, problems: problems.map(({ text }) => text) };
}
