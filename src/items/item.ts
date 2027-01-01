// The parts and the fluids that move on belts and in pipes, and that buildings cost.
import { iconOf } from "../factory/icons.js";
import { isFluid, itemName, numberFormat, sinkPoints } from "./recipes.js";

/**
 * An item of the game: a part, a fluid or a gas. Each item has exactly one object, so you can compare items with `===`. Plain data, such as a file or the plan
 * of an app, contains only the key of an item.
 */
export class Item {
  private static readonly known = new Map<string, Item>();
  /** The class in the game without _C, such as Desc_IronPlate. */
  readonly key: string;

  private constructor(key: string) {
    this.key = key;
  }
  /** The item with a key. One that this library does not know, such as from a mod, has its key as the name. */
  static of(key: string): Item {
    let item = Item.known.get(key);
    if (!item) Item.known.set(key, (item = new Item(key)));
    return item;
  }

  /** The power in a network of power lines, or of generators. Its rates are in MW. */
  static readonly power = Item.of("Power");

  /** The name in the game. */
  get name(): string {
    return itemName(this.key);
  }
  /** If it is a fluid or a gas, so that it needs a pipe. */
  get isFluid(): boolean {
    return isFluid(this.key);
  }
  /** The points for one in an AWESOME Sink. It is 0 if the sink does not take it: a fluid, or a few items such as Uranium Waste. */
  get sinkPoints(): number {
    return sinkPoints(this.key);
  }
  /** The number of its icon in the game, for the `icon` of a Factory. */
  get icon(): number | undefined {
    return iconOf(this.key);
  }
  /** The unit of its rates: /min for a part, m³/min for a fluid, and MW for power. */
  get unit(): string {
    if (this === Item.power) return " MW";
    return this.isFluid ? " m³/min" : "/min";
  }
  /** A rate of it as text, such as 30/min or 30 m³/min. */
  rateText(perMinute: number): string {
    return numberFormat(perMinute) + this.unit;
  }
  /** The key, as in plain data. */
  toJSON(): string {
    return this.key;
  }
  /** The key, so that an item can be a part of an id. */
  toString(): string {
    return this.key;
  }
}

/** A map from items to values, such as the rate of each item in a minute. As plain data, it is an object with the keys of the items, which `from` reads. */
export class ItemMap<Value = number> extends Map<Item, Value> {
  static from<Value = number>(data: Readonly<Record<string, Value>>): ItemMap<Value> {
    return new ItemMap(Object.entries(data).map(([key, value]) => [Item.of(key), value]));
  }
  /** A copy with another value for an item, or without the item if there is none. */
  with(item: Item, value?: Value): ItemMap<Value> {
    const all = new ItemMap(this);
    if (value === undefined) all.delete(item);
    else all.set(item, value);
    return all;
  }
  toJSON(): Record<string, Value> {
    return Object.fromEntries([...this].map(([item, value]) => [item.key, value]));
  }
}
