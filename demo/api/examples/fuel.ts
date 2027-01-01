import { Extractor, Generator } from "satisfactory-engine/factory";
import type { Model } from "satisfactory-engine/model";
import { Item, type Purity } from "satisfactory-engine/plan";

export default function (
  model: Model,
  { fuel, purity }: { fuel: string; purity: Purity },
) {
  const generator = new Generator("GeneratorCoal");
  generator.fuel = Item.of(fuel); // one of generator.fuels

  const miner = new Extractor("MinerMk1", { at: [24, 0, 0] });
  miner.item = Item.of("Desc_OreIron"); // one of miner.items
  miner.purity = purity; // of its node

  for (const machine of [generator, miner]) machine.draw(model);
  for (const { at, items } of generator.inputs) {
    // Each input takes one item here: the fuel or the water.
    const [item, perMinute] = generator.rates.in.find(([item]) => items.includes(item))!;
    model.label(item.name, at, { sub: item.rateText(perMinute), lane: true });
  }
  const [[ore, perMinute]] = miner.rates.out;
  const sub = `${ore.name} ${ore.rateText(perMinute)}`;
  model.label(miner.name, miner.tip, { sub });
  model.label(generator.name, generator.tip, { sub: `${generator.production} MW` });
  return { fuels: generator.fuels.map((item) => item.name) };
}
