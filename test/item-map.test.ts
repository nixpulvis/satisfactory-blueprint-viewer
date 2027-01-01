import { expect, test } from "vitest";
import { Item, ItemMap } from "../src/factory/index.js";

const iron = Item.of("Desc_IronPlate"),
  rod = Item.of("Desc_IronRod");

test("an ItemMap is an object with the keys of the items in a file", () => {
  const rates = new ItemMap([
      [iron, 20],
      [rod, 15],
    ]),
    text = JSON.stringify(rates);
  expect(text).toBe('{"Desc_IronPlate":20,"Desc_IronRod":15}');
  expect(ItemMap.from(JSON.parse(text))).toEqual(rates);
});
test("with gives another map and leaves the first one as it is", () => {
  const rates = new ItemMap([[iron, 20]]);
  expect([...rates.with(rod, 15).keys()]).toEqual([iron, rod]);
  expect(rates.with(iron).size).toBe(0);
  expect(rates.get(iron)).toBe(20);
});
