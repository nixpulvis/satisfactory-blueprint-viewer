import { Item } from "../src/plan/index.js";

/** The same as plain data, with the key of each item, and with an object for each map of items. */
export const keys = (value: unknown) =>
  JSON.parse(JSON.stringify(value, (_, v) => (v instanceof Map ? Object.fromEntries([...v].map(([k, n]) => [k instanceof Item ? k.key : k, n])) : v)));
