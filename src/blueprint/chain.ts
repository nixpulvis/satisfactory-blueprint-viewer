// Power without poles: lines that go from building to building.
import * as THREE from "three";
import { MATERIALS, box, ribbon, type Model, type Vec3 } from "../model/index.js";
import { drawBlueprint } from "./draw.js";
import { jointsOf } from "./power.js";
import { placed, type Blueprint, type BuildingData } from "./read.js";

const isPole = ({ type }: BuildingData) => /^PowerPoleMk\d$/.test(type),
  isSwitch = ({ type }: BuildingData) => /PowerSwitch$/.test(type),
  /** A line that goes through a building counts as much longer than any line in a blueprint. */
  CROSSING = 1000;

/** A power line between two buildings, from joint to joint. */
function lineOf(a: BuildingData, b: BuildingData): BuildingData {
  const line = [a, b].map((q) => placed(q, jointsOf(q.type)[0])) as [Vec3, Vec3];
  return { id: `PowerLine ${a.id} ${b.id}`, type: "PowerLine", position: line[1], rotation: [0, 0, 0, 1], scale: [1, 1, 1], wire: [a.id, b.id], line };
}

/** The power lines that go through a building, if they are all in the blueprint at once. */
function crossed(blueprint: Blueprint, lines: BuildingData[]) {
  const model = {
    root: new THREE.Group(),
    belt: (group: THREE.Object3D, points: Vec3[]) => ribbon(group, { points, material: MATERIALS.path }),
    lift: (group: THREE.Object3D, { bottom, top }: { bottom: number; top: number }) =>
      box(group, { size: [2, top - bottom, 2], at: [0, (top + bottom) / 2, 0], material: MATERIALS.path }),
    flow: () => {},
  } as unknown as Model;
  return new Set(
    drawBlueprint(model, { ...blueprint, buildings: [...blueprint.buildings, ...lines] })
      .crossings()
      .map(({ wire }) => wire),
  );
}

/** The best order to join n things in one line. It starts at each of them, always goes to the nearest one, and then turns parts around while that helps. */
function shortest(n: number, cost: (i: number, j: number) => number): number[] {
  const total = (l: number[]) => l.slice(1).reduce((sum, q, i) => sum + cost(l[i], q), 0),
    all = Array.from({ length: n }, (_, i) => i),
    improved = (order: number[]) => {
      let best = order;
      for (let again = true; again;) {
        again = false;
        for (let i = 0; i < n - 1; i++)
          for (let j = i + 1; j < n; j++) {
            const next = [...best.slice(0, i), ...best.slice(i, j + 1).reverse(), ...best.slice(j + 1)];
            if (total(next) < total(best) - 1e-6) [best, again] = [next, true];
          }
      }
      return best;
    },
    from = (start: number) => {
      const order = [start],
        rest = all.filter((i) => i !== start);
      while (rest.length) {
        rest.sort((a, b) => cost(order.at(-1)!, a) - cost(order.at(-1)!, b));
        order.push(rest.shift()!);
      }
      return improved(order);
    };
  return all.map(from).reduce((a, b) => (total(b) < total(a) - 1e-6 ? b : a), all);
}

/**
 * The blueprint without its power poles: the power lines go from building to building instead. In the game this needs the research
 * Upgraded Power Connectors, which gives each building two connections. The buildings that were on the same poles become one line, with a
 * free connection at each of its two ends, for the next copy. Of all orders it takes one where the fewest power lines go through a building.
 *
 * Buildings that were not on a pole stay as they are, and so do the poles that also power something else, such as a switch.
 */
export function chainPower<B extends Blueprint>(blueprint: B): B {
  const { buildings } = blueprint,
    byId = new Map(buildings.map((b) => [b.id, b])),
    wires = buildings.filter((b) => b.wire?.every((id) => byId.has(id))),
    near = new Map<string, string[]>();
  for (const [a, b] of wires.map((w) => w.wire!)) {
    near.set(a, [...(near.get(a) ?? []), b]);
    near.set(b, [...(near.get(b) ?? []), a]);
  }
  const gone = new Set<BuildingData>(),
    groups: BuildingData[][] = [],
    seen = new Set<string>();
  for (const pole of buildings.filter(isPole)) {
    if (seen.has(pole.id) || !near.has(pole.id)) continue;
    const ids = new Set([pole.id]);
    for (const id of ids) near.get(id)!.forEach((q) => ids.add(q));
    ids.forEach((id) => seen.add(id));
    const all = [...ids].map((id) => byId.get(id)!),
      powered = all.filter((b) => !isPole(b));
    // The place for a line is not known for all types, but one building alone needs none.
    if (!powered.length || powered.some((b) => isSwitch(b) || (powered.length > 1 && !jointsOf(b.type).length))) continue;
    groups.push(powered);
    for (const b of [...all.filter(isPole), ...wires.filter((w) => ids.has(w.wire![0]))]) gone.add(b);
  }
  if (!groups.length) return blueprint;
  const rest = { ...blueprint, buildings: buildings.filter((b) => !gone.has(b)) },
    // All lines that are possible, to see once which of them go through a building.
    possible = groups.map((g) => g.map((a, i) => g.map((b, j) => (i < j ? lineOf(a, b) : undefined)))),
    bad = crossed(
      rest,
      possible.flat(2).filter((l) => l !== undefined),
    ),
    lines = possible.flatMap((table) => {
      const line = (i: number, j: number) => table[Math.min(i, j)][Math.max(i, j)]!,
        cost = (i: number, j: number) => {
          const l = line(i, j),
            [from, to] = l.line!;
          return Math.hypot(...from.map((v, k) => v - to[k])) + (bad.has(l) ? CROSSING : 0);
        },
        order = shortest(table.length, cost);
      return order.slice(1).map((q, i) => line(order[i], q));
    });
  return { ...rest, buildings: [...rest.buildings, ...lines] };
}
