import { Item } from "../src/factory/index.js";
import type { Piece } from "../src/production/piece.js";

/** The same as plain data, with the key of each item, and with an object for each map of items. */
export const keys = (value: unknown) =>
  JSON.parse(JSON.stringify(value, (_, v) => (v instanceof Map ? Object.fromEntries([...v].map(([k, n]) => [k instanceof Item ? k.key : k, n])) : v)));

/** What a stack needs to know about the piece of a blueprint. */
export const standing = ({ ports, min, max, tight, slab }: Piece) => ({ ports, space: { min, max }, built: tight, floorBelow: slab });
