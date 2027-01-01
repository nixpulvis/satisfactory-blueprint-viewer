import { Extractor, Generator } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";
import { Item, number, type Purity } from "satisfactory-engine/plan";

export default function (
  model: Model,
  { fuel, purity }: { fuel: string; purity: Purity },
) {
  const generator = new Generator("GeneratorCoal");
  generator.fuel = Item.of(fuel); // one of generator.fuels

  const miner = new Extractor("MinerMk1", { at: [24, 0, 0] });
  miner.item = Item.of("Desc_OreIron"); // one of miner.items
  miner.purity = purity; // of its node

  for (const machine of [generator, miner]) {
    machine.draw(model);
    model.label(machine.name, machine.tip);
    const { in: needs, out } = machine.rates;
    for (const port of machine.ports) {
      const rate = [...needs, ...out].find(([item]) => port.items.includes(item));
      if (!rate) continue;
      const [item, perMinute] = rate;
      const sub = item.rateText(perMinute);
      model.label(item.name, port.at, { sub, lane: true, out: port.out });
    }
  }
  return { production: `${number(generator.production)} MW` };
}
