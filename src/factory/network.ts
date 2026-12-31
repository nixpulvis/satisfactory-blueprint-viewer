// What is connected to what. It is the same inside of a factory and between factories: a node can be a machine or a whole factory.
import type { Port } from "../plan/piece.js";
import { copiesOf, shortfalls, solve, throughCap, type Cap, type Link, type Mix, type Shortfall, type Solution, type Stop } from "../plan/solve.js";

/** The power in the net of a node, in MW. All other keys of a net are items. */
export const POWER = "Power";

/** Something that takes or makes items or power. */
export interface NetworkNode {
  id: string;
  /** In a minute, or in MW for POWER: above 0 is what it makes, and below 0 is what it needs. */
  net: Readonly<Record<string, number>>;
  /** Its openings, if it is a factory. */
  ports?: Port[];
}
/** A connection from one node to another. A power line has no direction, thus its from and its to can be the other way round. */
export type NetworkLink = Link;

export interface NetworkOptions<N extends NetworkNode = NetworkNode> {
  nodes: Iterable<N>;
  links: Iterable<NetworkLink>;
  /** The nodes that get an item from outside, and those that send one there. */
  inputs?: Iterable<{ to: string; item: string }>;
  outputs?: Iterable<{ from: string; item: string }>;
}

/** What a person asks of a network. */
export interface SolveOptions {
  /** By the id of the node: its goal, its limit, and the other settings of a Stop. */
  stops?: Readonly<Record<string, Omit<Stop, "id" | "piece">>>;
  caps?: Cap[];
  mixes?: Mix[];
  /** Lists of connections, by their ids, that carry only what the others can't bring. The first list carries the least. */
  last?: string[][];
}

/** Nodes and the connections between them. Belts, pipes and power lines each have one of their own. */
export class Network<N extends NetworkNode = NetworkNode> {
  readonly nodes: ReadonlyMap<string, N>;
  readonly links: readonly NetworkLink[];
  readonly inputs: readonly { to: string; item: string }[];
  readonly outputs: readonly { from: string; item: string }[];
  private known?: N[][];

  /** It throws an error if a connection has an end that is not one of the nodes. */
  constructor({ nodes, links, inputs = [], outputs = [] }: NetworkOptions<N>) {
    this.nodes = new Map([...nodes].map((n) => [n.id, n]));
    this.links = [...links];
    this.inputs = [...inputs];
    this.outputs = [...outputs];
    for (const id of [...this.links.flatMap((l) => [l.from, l.to]), ...this.inputs.map((i) => i.to), ...this.outputs.map((o) => o.from)])
      if (!this.nodes.has(id)) throw new Error(`The network has a connection to ${id}, but no node with this id.`);
  }

  /** The connections that bring something to a node. */
  into(id: string): NetworkLink[] {
    return this.links.filter((l) => l.to === id);
  }
  /** The connections that take something away from a node. */
  outOf(id: string): NetworkLink[] {
    return this.links.filter((l) => l.from === id);
  }

  /** The nodes that are connected with each other, also through others. For power, each group is one power grid. */
  get groups(): N[][] {
    if (this.known) return this.known;
    const beside = new Map([...this.nodes.keys()].map((id) => [id, [] as string[]]));
    for (const { from, to } of this.links) {
      beside.get(from)!.push(to);
      beside.get(to)!.push(from);
    }
    const seen = new Set<string>(),
      groups: N[][] = [];
    for (const start of this.nodes.keys()) {
      if (seen.has(start)) continue;
      const group = new Set([start]);
      for (const id of group) for (const next of beside.get(id)!) group.add(next);
      for (const id of group) seen.add(id);
      groups.push([...group].map((id) => this.nodes.get(id)!));
    }
    return (this.known = groups);
  }

  /** The nodes as the solver takes them. */
  private stops({ stops = {} }: SolveOptions): Stop[] {
    for (const id of Object.keys(stops)) if (!this.nodes.has(id)) throw new Error(`There is a goal or a limit for ${id}, but no node with this id.`);
    return [...this.nodes.values()].map(({ id, net, ports }) => ({ ...stops[id], id, piece: { net, ...(ports && { ports }) } }));
  }
  /** How much of each node the goals need. The net of a node is what one copy of it does. */
  solve(options: SolveOptions = {}): NetworkSolution {
    const solution = solve(this.stops(options), [...this.links], options.caps, options.mixes, options.last);
    return new NetworkSolution(solution, () => this.shortfalls(options, solution));
  }
  /**
   * The goals that the limits hold back, and which limits do it. reached says how much of each goal there is. A solution has its own shortfalls.
   * This one is for an app that solves in more than one step, and puts the results together.
   */
  shortfalls(options: SolveOptions, solution: Pick<Solution, "reached">): Shortfall[] {
    return shortfalls(this.stops(options), [...this.links], solution, options.caps, options.mixes);
  }
}

/** The answer of Network.solve: how much of each node works, and what each connection carries. */
export class NetworkSolution implements Solution {
  readonly runs: Solution["runs"];
  readonly flows: Solution["flows"];
  readonly needs: Solution["needs"];
  readonly spare: Solution["spare"];
  readonly reached: Solution["reached"];
  readonly most: Solution["most"];
  readonly grown: Solution["grown"];
  private known?: Shortfall[];

  constructor(
    { runs, flows, needs, spare, reached, most, grown }: Solution,
    private readonly findShortfalls: () => Shortfall[],
  ) {
    this.runs = runs;
    this.flows = flows;
    this.needs = needs;
    this.spare = spare;
    this.reached = reached;
    this.most = most;
    this.grown = grown;
  }

  /** The goals that the limits hold back, and which limits do it. */
  get shortfalls(): Shortfall[] {
    return (this.known ??= this.findShortfalls());
  }
  /** How many copies of a node to build, and the speed of each. clock is the highest speed that they may have, and have is how many there are. */
  copies(id: string, options?: { clock?: number; have?: number }): { copies: number; speed: number } {
    return copiesOf(this.runs[id] ?? 0, options);
  }
  /** How much goes through a cap in a minute. */
  through(cap: Cap): number {
    return throughCap(cap, this);
  }
}
