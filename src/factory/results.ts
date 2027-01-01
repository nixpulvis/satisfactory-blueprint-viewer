// What an Analysis and a Layout share: each part is worked out when somebody asks for it the first time, and then it stays.
import type { FactoryData } from "./building-data.js";
import type { Factory } from "./factory.js";

export abstract class Results {
  private readonly known = new Map<string, unknown>();

  constructor(readonly factory: Factory) {}

  /** Work something out only one time. */
  protected once<T>(name: string, find: () => T): T {
    if (!this.known.has(name)) this.known.set(name, find());
    return this.known.get(name) as T;
  }
  protected get data(): FactoryData {
    return this.factory.whole;
  }
}
