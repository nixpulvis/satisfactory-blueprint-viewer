// Which way the fluid goes in each pipe of a copy in a stack. In a blueprint alone, it comes in or goes out at the opening. In a stack, a pipe
// can also join the copies inside, and then some of the pipes go the other way, and others have no flow.
import { connectorsOf } from "../blueprint/connectors.js";
import type { Blueprint, Building } from "../blueprint/read.js";
import type { Vec3 } from "../model/index.js";
import type { Lane } from "./lanes.js";
import { place } from "./piece.js";
import type { Tap } from "./stack.js";

/** A straight part of a pipe, in the direction of the fluid. Without flow, moving is false. */
export interface PipeRun {
  path: [Vec3, Vec3];
  moving: boolean;
}
interface Edge {
  pipe: string;
  ends: [string, string];
  at: [Vec3, Vec3];
}

const NEAR = 0.05,
  far = (a: Vec3, b: Vec3) => Math.hypot(...a.map((v, i) => v - b[i])),
  isJoint = ({ type }: Building) => type.startsWith("PipelineJunction"),
  isPipe = ({ type }: Building) => /^Pipeline(MK2)?(_NoIndicator)?$/.test(type);

/**
 * The parts of each pipe of a lane, by the id of the pipe. flows is what flowsOf gives for the blueprint, and taps are the places where the
 * copy joins the others (Stack.taps). There is no answer for pipes in a loop.
 */
export function pipeRuns({ buildings }: Blueprint, { port, at, next }: Lane, flows: Map<string, number>, taps: Tap[]): Map<string, PipeRun[]> | undefined {
  const byId = new Map(buildings.map((b) => [b.id, b])),
    joined = new Map<string, [id: string, end: string]>(),
    /** What each place takes, for an input. For an output it is what each place gives, and all goes the other way. */
    takes = new Map<string, number>(),
    joints = new Map<string, Vec3>(),
    seen = new Set<string>();
  let edges: Edge[] = [],
    own = 0;
  for (const b of buildings)
    for (const { name, to } of b.ends ?? []) {
      if (!to) continue;
      joined.set(b.id + "\n" + name, to);
      joined.set(to.join("\n"), [b.id, name]);
    }
  const visit = (id: string) => {
    const b = byId.get(id);
    if (!b || seen.has(id)) return;
    seen.add(id);
    if (isJoint(b)) {
      joints.set(id, b.position);
      for (const { name } of connectorsOf(b.type)) visit(joined.get(id + "\n" + name)?.[0] ?? "");
    } else if (isPipe(b) && b.path) {
      const ends = [0, 1].map((i) => {
        const to = joined.get(`${id}\nPipelineConnection${i}`),
          other = to && byId.get(to[0]);
        if (other && (isJoint(other) || isPipe(other))) {
          visit(other.id);
          return isJoint(other) ? other.id : [id, other.id].sort().join("\n");
        }
        if (other) {
          const flow = Math.abs(flows.get(id) ?? 0);
          own += flow;
          takes.set(`${id} ${i}`, flow);
        }
        return `${id} ${i}`;
      }) as [string, string];
      edges.push({ pipe: id, ends, at: [place(b.path[0], b), place(b.path.at(-1)!, b)] });
    }
  };
  visit(port.end[0]);

  /** The junction or the end of a pipe at a place. In the middle of a pipe, that becomes two parts. */
  const nodeAt = (p: Vec3) => {
    for (const { ends, at } of edges) for (const i of [0, 1]) if (far(at[i], p) < NEAR) return ends[i];
    // A place can also be the middle of a junction, or a free arm of it.
    for (const [id, middle] of joints) if (far(middle, p) < 1 + NEAR) return id;
    const edge = edges.find(({ at: [a, b] }) => far(a, p) + far(p, b) < far(a, b) + NEAR);
    if (!edge) return;
    const node = "tap " + p.join();
    edges = edges.flatMap((e): Edge[] =>
      e === edge
        ? [
            { ...e, ends: [e.ends[0], node], at: [e.at[0], p] },
            { ...e, ends: [node, e.ends[1]], at: [p, e.at[1]] },
          ]
        : [e],
    );
    return node;
  };
  let start: string | undefined,
    rest = -1;
  for (const tap of taps) {
    const node = nodeAt(tap.at ?? at);
    if (!node) return;
    if (tap.copies < 0) start = node;
    else takes.set(node, (takes.get(node) ?? 0) + tap.copies * own);
    rest -= tap.copies;
  }
  // What is left goes to the next copies of the same row.
  const on = rest > 1e-6 && next && nodeAt(next);
  if (on) takes.set(on, (takes.get(on) ?? 0) + rest * own);
  if (!start) return;

  const runs = new Map<string, PipeRun[]>(),
    done = new Set<string>(),
    used = new Set<Edge>();
  let loop = false;
  /** How much goes to a place and to all behind it. */
  const behind = (node: string): number => {
    if (done.has(node)) loop = true;
    if (loop) return 0;
    done.add(node);
    let sum = takes.get(node) ?? 0;
    for (const edge of edges) {
      const i = edge.ends.indexOf(node);
      if (i < 0 || used.has(edge)) continue;
      used.add(edge);
      const flow = behind(edge.ends[1 - i]),
        path: [Vec3, Vec3] = (i === 0) !== port.out ? edge.at : [edge.at[1], edge.at[0]];
      runs.set(edge.pipe, [...(runs.get(edge.pipe) ?? []), { path, moving: flow > 1e-6 }]);
      sum += flow;
    }
    return sum;
  };
  behind(start);
  return loop ? undefined : runs;
}
