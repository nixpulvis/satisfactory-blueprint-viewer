// What is connected to what. It is the same inside of a factory and between factories: a node can be a machine or a whole factory.
import { Item } from "../items/item.js";
import type { FactoryPort } from "../production/piece.js";
import * as solver from "../production/solve.js";
import type { Mix, Shortfall } from "../production/solve.js";
import type { Building } from "./building.js";
import type { Factory } from "./factory.js";

/** A connection that brings an item from one node to another. */
/** A connection that brings an item from one node of a network to another. */
export interface Link {
  id: string;
  from: string;
  to: string;
  item: Item;
  /** What it brings goes in before the rest, such as water that comes back. */
  first?: boolean;
}
/** A machine or a factory in a network, which takes or makes items or power. */
export interface NetworkNode {
  id: string;
  /** In a minute, or in MW for `Item.power`: above 0 is what it makes, and below 0 is what it needs. */
  net: ReadonlyMap<Item, number>;
  /** Its openings, if it is a factory. */
  ports?: readonly FactoryPort[];
  /** What the node is: a building, or a factory. */
  building?: Building;
  factory?: Factory;
}
/** What `new Network` takes. */
export interface NetworkOptions {
  /** A factory with an id is enough: it knows its net. */
  nodes: Iterable<NetworkNode | { id: string; factory: Factory }>;
  /** A power line has no direction, thus its from and its to can be the other way round. */
  links: Iterable<Link>;
  /** The nodes that get an item from outside, and those that send one there. */
  inputs?: Iterable<{ to: string; item: Item }>;
  outputs?: Iterable<{ from: string; item: Item }>;
}

/** The amount of an item that must remain after the connections take their share. */
export interface Output {
  item: Item;
  /** In a minute. */
  rate: number;
  /** As much as the limits of the plan permit, after all outputs without this have their part. If no limit holds it back, it is rate. */
  most?: boolean;
}
/** The requirements for one node, such as its output and its limit. */
export interface NodeOptions {
  /** The most copies. Without it, the network takes as many as it needs. */
  limit?: number;
  /**
   * How much it does in any case, if the limits and the other outputs permit it. What nobody needs of that is left over, and no other node makes more to
   * use it.
   */
  least?: number;
  /** Without a limit: the outputs with a free size behind it grow until it does this much. It can do more. */
  size?: number;
  /**
   * How much one copy does at the clock speed that a person set: 2 for 200%. If no limit holds the outputs with `most` behind it back, they get
   * the size where all copies of it are at that speed: at least one, and as many whole copies as are the nearest to what one copy of the ends needs.
   */
  full?: number;
  /** What must be left of an item after the connections took their part. */
  output?: Output;
  /** Items that also come from outside if the connections do not bring enough, such as fresh water beside water that goes around. */
  open?: Item[];
  /**
   * Items that stop it when they have no place to go, because it makes something else too. If the outputs permit, it makes no more of them than its
   * connections take: a refinery does not grow for its byproduct if another node can bring the rest of that.
   */
  stuck?: Item[];
}
/** The maximum amount of an item that a set of connections carries together, such as all connections into one part of a factory. */
export interface Cap {
  id: string;
  /** In a minute. It is Infinity if there is only a `least`. */
  rate: number;
  /** What goes through in any case, as `least` of a node. */
  least?: number;
  /** The connections, by their ids. One that is here twice counts twice, as its items go through the cap two times. */
  links: string[];
  /** Also what these nodes take from outside the network, or have left of the item. */
  rest?: { node: string; item: Item }[];
}
/** The requirements that `Network.solve` must meet. */
export interface SolveOptions {
  /** By the id of the node. */
  nodes?: Readonly<Record<string, NodeOptions>>;
  caps?: Cap[];
  mixes?: Mix[];
  /** Lists of connections, by their ids, that carry only what the others can't bring. The first list carries the least. */
  last?: string[][];
}

// The solver works with the keys of the items.
const keyed = <T extends { item: Item }>(o: T) => ({ ...o, item: o.item.key }),
  capOf = (cap: Cap): solver.Cap => ({ ...cap, rest: cap.rest?.map(keyed) }),
  itemsIn = (all: Record<string, Record<string, number>>) =>
    Object.fromEntries(Object.entries(all).map(([id, rates]) => [id, new Map(Object.entries(rates).map(([key, rate]) => [Item.of(key), rate]))])),
  keysIn = (all: Readonly<Record<string, ReadonlyMap<Item, number>>>) =>
    Object.fromEntries(Object.entries(all).map(([id, rates]) => [id, Object.fromEntries([...rates].map(([item, rate]) => [item.key, rate]))]));

/** Nodes and the connections between them. A factory has separate networks for belts, pipes and power lines. */
export class Network {
  readonly nodes: ReadonlyMap<string, NetworkNode>;
  readonly links: readonly Link[];
  readonly inputs: readonly { to: string; item: Item }[];
  readonly outputs: readonly { from: string; item: Item }[];
  private known?: NetworkNode[][];

  /** It throws an error if a connection has an end that is not one of the nodes. */
  constructor({ nodes, links, inputs = [], outputs = [] }: NetworkOptions) {
    this.nodes = new Map([...nodes].map((n) => [n.id, "net" in n ? n : { ...n, net: n.factory.analysis.net, ports: n.factory.ports }]));
    this.links = [...links];
    this.inputs = [...inputs];
    this.outputs = [...outputs];
    for (const id of [...this.links.flatMap((l) => [l.from, l.to]), ...this.inputs.map((i) => i.to), ...this.outputs.map((o) => o.from)])
      if (!this.nodes.has(id)) throw new Error(`The network has a connection to ${id}, but no node with this id.`);
  }

  /** The connections that bring something to a node. */
  into(id: string): Link[] {
    return this.links.filter((l) => l.to === id);
  }
  /** The connections that take something away from a node. */
  outOf(id: string): Link[] {
    return this.links.filter((l) => l.from === id);
  }

  /** The nodes that are connected with each other, also through others. For power, each group is one power grid. */
  get groups(): NetworkNode[][] {
    if (this.known) return this.known;
    const beside = new Map([...this.nodes.keys()].map((id) => [id, [] as string[]]));
    for (const { from, to } of this.links) {
      beside.get(from)!.push(to);
      beside.get(to)!.push(from);
    }
    const seen = new Set<string>(),
      groups: NetworkNode[][] = [];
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
  private asked({ nodes = {} }: SolveOptions): solver.SolverNode[] {
    for (const id of Object.keys(nodes)) if (!this.nodes.has(id)) throw new Error(`There is an output or a limit for ${id}, but no node with this id.`);
    return [...this.nodes.values()].map(({ id, net, ports }) => {
      const { output, open, stuck, ...rest } = nodes[id] ?? {};
      return {
        ...rest,
        ...(output && { output: keyed(output) }),
        ...(open && { open: open.map(({ key }) => key) }),
        ...(stuck && { stuck: stuck.map(({ key }) => key) }),
        id,
        piece: { net: Object.fromEntries([...net].map(([item, rate]) => [item.key, rate])), ...(ports && { ports: [...ports] }) },
      };
    });
  }
  /** How much of each node the outputs need. The net of a node is what one copy of it does. */
  solve(options: SolveOptions = {}): NetworkSolution {
    const solution = solver.solve(this.asked(options), this.links.map(keyed), options.caps?.map(capOf), options.mixes, options.last);
    return new NetworkSolution(solution, () => this.shortfalls(options, solution));
  }
  /**
   * The outputs that the limits hold back, and which limits do it. reached says how much of each output there is. A solution has its own shortfalls.
   * This one is for an app that solves in more than one step, and puts the results together.
   */
  shortfalls(options: SolveOptions, { reached }: Pick<NetworkSolution, "reached">): Shortfall[] {
    return solver.shortfalls(this.asked(options), this.links.map(keyed), { reached }, options.caps?.map(capOf), options.mixes);
  }

  /**
   * How many copies to build for a run, and the speed of each. clock is the highest speed that they may have: with 2 for 200%, half as many are enough.
   * have is how many copies there are: all of them work, and share the run.
   */
  static copiesFor(run: number, options?: { clock?: number; have?: number }): { copies: number; speed: number } {
    return solver.copiesOf(run, options);
  }
}

/** The result of `Network.solve`: how much of each node the network needs, and what each connection carries. */
export class NetworkSolution {
  /** How much of each node works, by its id: 1.5 is one and a half copies. */
  readonly runs: Record<string, number>;
  /** What each connection carries in a minute, by its id. */
  readonly flows: Record<string, number>;
  /** What each node takes from outside the network, by its id. */
  readonly needs: Record<string, Map<Item, number>>;
  /** What is left of each item that a node makes, by its id. */
  readonly spare: Record<string, Map<Item, number>>;
  /** The part of each output that there is, by the id of its node: 1 is all of it. */
  readonly reached: Record<string, number>;
  /** For each output with most that a limit holds back: how much it makes in a minute. */
  readonly most: Record<string, number>;
  /** For each output with a free size: the node or the cap whose clock speed or limit decides it. Without one, it makes its rate. */
  readonly grown: Record<string, string>;
  private known?: Shortfall[];

  /** @internal Network.solve makes it. */
  constructor(
    { runs, flows, needs, spare, reached, most, grown }: solver.Solution,
    private readonly findShortfalls: () => Shortfall[],
  ) {
    this.runs = runs;
    this.flows = flows;
    this.needs = itemsIn(needs);
    this.spare = itemsIn(spare);
    this.reached = reached;
    this.most = most;
    this.grown = grown;
  }

  /** The outputs that the limits hold back, and which limits do it. */
  get shortfalls(): Shortfall[] {
    return (this.known ??= this.findShortfalls());
  }
  /** How many copies of a node to build, and the speed of each. The options are those of `Network.copiesFor`. */
  copies(id: string, options?: { clock?: number; have?: number }): { copies: number; speed: number } {
    return Network.copiesFor(this.runs[id] ?? 0, options);
  }
  /** How much goes through a cap in a minute. */
  throughCap(cap: Cap): number {
    return solver.throughCap(capOf(cap), { flows: this.flows, needs: keysIn(this.needs), spare: keysIn(this.spare) });
  }
}
