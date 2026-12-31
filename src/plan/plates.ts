// The numbers of a blueprint as plates on its model: what each belt and pipe carries, and what each machine makes and needs.
import { kindOf, type Layer } from "../blueprint/catalog.js";
import type { Blueprint, Building } from "../blueprint/read.js";
import type { Vec3 } from "../model/index.js";
import { isLine, joints, keyOf } from "./joined.js";
import type { Numbers } from "./numbers.js";
import { place } from "./piece.js";
import { itemName, number, perMinute, rateText } from "./recipes.js";

export interface Plate {
  /** The building that it is about. For a line of belts, it is the one in the middle. */
  id: string;
  layer: Layer;
  lines: string[];
  /** The place that it points to. */
  at: Vec3;
  /** How long or wide the thing is, in meters. */
  size: number;
  /** Which plates get their places first: 0 is a building, and 1 is a belt or a pipe. */
  rank: number;
  /** A belt is too slow, or a machine waits or stops at times. */
  wrong: boolean;
}

const lengthOf = (path: Vec3[]) => path.slice(1).reduce((sum, p, i) => sum + Math.hypot(...p.map((v, k) => v - path[i][k])), 0);
/** The way of a belt, a lift or a pipe in the blueprint. */
const pathOf = (b: Building): Vec3[] => (b.path ?? [[0, 0, 0], b.top ?? [0, 0, 0]]).map((p) => place(p as Vec3, b)); // prettier-ignore
/** The point at a part of the length of a path. */
function pointOn(path: Vec3[], length: number): Vec3 {
  for (let i = 1; i < path.length; i++) {
    const step = lengthOf([path[i - 1], path[i]]);
    if (length <= step && step) return path[i].map((v, k) => path[i - 1][k] + ((v - path[i - 1][k]) * length) / step) as Vec3;
    length -= step;
  }
  return path[path.length - 1];
}

/** Belts that only pass on to each other have one plate together. A thing that carries, makes and needs nothing has none. */
export function platesOf({ buildings }: Blueprint, { flows, piece }: Pick<Numbers, "flows" | "piece">): Plate[] {
  const byId = new Map(buildings.map((b) => [b.id, b])),
    joined = joints(buildings),
    seen = new Set<string>(),
    plates: Plate[] = [];
  /** The lines from one end of a line on, up to the next machine or splitter. */
  const follow = (b: Building, end: string) => {
    const list: Building[] = [];
    for (;;) {
      const to = joined.get(keyOf(b.id, end)),
        next = to && byId.get(to[0]);
      if (!next || !isLine(next) || seen.has(next.id)) return list;
      seen.add(next.id);
      list.push(next);
      b = next;
      end = to[1].endsWith("0") ? to[1].slice(0, -1) + "1" : to[1].slice(0, -1) + "0";
    }
  };
  for (const b of buildings) {
    const flow = flows.get(b.id),
      work = piece.works.get(b.id);
    if (flow?.perMinute && !seen.has(b.id)) {
      seen.add(b.id);
      const name = b.type.startsWith("Pipeline") ? "PipelineConnection" : "ConveyorAny",
        run = [...follow(b, name + "0").reverse(), b, ...follow(b, name + "1")],
        size = run.reduce((sum, r) => sum + lengthOf(pathOf(r)), 0);
      let left = size / 2,
        middle = run[0];
      for (const r of run) {
        middle = r;
        const length = lengthOf(pathOf(r));
        if (left <= length) break;
        left -= length;
      }
      // A line of the run can go the other way than the run, but its middle is near enough then.
      const path = pathOf(middle),
        [item] = flow.items,
        rate = perMinute(Math.abs(flow.perMinute), name === "PipelineConnection");
      plates.push({
        id: middle.id,
        layer: kindOf(middle.type).layer,
        lines: flow.items.length > 1 ? [rate, ...flow.items.map(itemName)] : [item ? `${itemName(item)} ${rate}` : rate],
        at: pointOn(path, run.length > 1 ? Math.min(left, lengthOf(path)) : lengthOf(path) / 2),
        size,
        rank: 1,
        wrong: run.some((r) => Math.abs(flows.get(r.id)?.perMinute ?? 0) > (flows.get(r.id)?.most ?? Infinity) * (1 + 1e-4)),
      });
    }
    if (!work) continue;
    const { shape, layer } = kindOf(b.type),
      [w, h] = shape.is === "machine" || shape.is === "box" ? [Math.max(shape.w, shape.l), shape.h] : [2, "h" in shape ? shape.h : 1],
      main = work.out.length ? work.out : work.in,
      lines = [
        // A fluid that comes out beside the product matters too.
        ...main.map(([item, rate]) => `${work.out.length ? "" : "Input: "}${itemName(item)} ${rateText(item, rate)}`),
        ...(work.consumption ? [`${number(+work.consumption.toFixed(1))} MW`] : []),
        ...(work.production ? [`Production: ${number(+work.production.toFixed(1))} MW`] : []),
      ];
    if (lines.length) plates.push({ id: b.id, layer, lines, at: place([0, h, 0], b), size: w, rank: 0, wrong: piece.limits.has(b.id) });
  }
  return plates;
}
