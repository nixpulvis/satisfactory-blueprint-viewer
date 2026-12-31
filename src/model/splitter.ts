// Splitters and mergers, with signs on the top that show where the items go in and out, and what the player set.
import { MATERIALS } from "./materials.js";
import { ORIGIN, box, extrude, turned, type Group, type Turned, type Vec2, type Vec3 } from "./shapes.js";

/** What an output of a Smart Splitter lets through. any is the usual one, and undefined is all that no other output has a rule for. */
export type SplitterRule = "any" | "none" | "undefined" | "overflow" | "item";
/** A side of a splitter or a merger where a belt joins it, for beltJoint. */
export interface BeltPort {
  /** The direction out of the building. */
  way: Vec2;
  out: boolean;
  /** The rules of an output. An output of a Programmable Splitter can have more than one. */
  rules?: SplitterRule[];
  /** The priority of an input of a Priority Merger: 0 is low, 1 is medium and 2 is high. */
  priority?: number;
}

/** The thickness of the signs on the top. */
const SIGN = 0.04;

/** Draw the sign of one port: a small arrow that shows the way of the items, with the setting behind it. An output that lets nothing through has none. */
function sign(group: Group, { way: [dx, dz], out, rules = ["any"], priority }: BeltPort, y: number) {
  if (out && rules.every((rule) => rule === "none")) return;
  // The port is at +x of this group.
  const g = turned(group, { at: [0, y, 0], turns: Math.atan2(-dz, dx) / (Math.PI / 2) }),
    flat = turned(g),
    overflow = out && rules.includes("overflow"),
    material = overflow ? MATERIALS.overflow : out ? MATERIALS.steel : MATERIALS.orange,
    bar = (x: number, width: number, length: number) => box(g, { size: [width, SIGN, length], at: [x, 0, 0], material }),
    arrow = (base: number, tip: number) => extrude(flat, { corners: [[base, -0.35], [tip, 0], [base, 0.35]], width: SIGN, material }); // prettier-ignore
  flat.rotation.x = -Math.PI / 2;
  if (out) arrow(1.3, 1.75);
  else arrow(1.75, 1.3);
  if (overflow) arrow(0.9, 1.35);
  // The game shows a priority with one to three lines too.
  if (!out) for (let i = 0; i <= (priority ?? -1); i++) bar(1.15 - i * 0.16, 0.07, 0.5);
  // A square for an item, as on the belts.
  else if (rules.includes("item")) bar(overflow ? 0.7 : 1.1, 0.24, 0.24);
}

/**
 * The body of a splitter or a merger, with any ports. It is for code that finds the ports somewhere else, such as portsAt, and it does not check them.
 * splitter, merger and the others make only what the game has. With its arrows it is still 2 m high, so that another one fits on it.
 */
export function beltJoint(group: Group, { at: [x, y, z] = ORIGIN, ports = [] }: Pick<Turned, "at"> & { ports?: BeltPort[] } = {}) {
  const body = 2 - (ports.length ? SIGN : 0),
    top = turned(group, { at: [x, y + body, z] });
  box(group, { size: [4, body, 4], at: [x, y + body / 2, z], material: MATERIALS.splitter, edges: true });
  for (const port of ports) sign(top, port, SIGN / 2);
}

/** The three sides of a splitter where items go out, or of a merger where they come in, as a person sees them who looks the way that the items go. */
export interface Sides<T> {
  center?: T;
  left?: T;
  right?: T;
}
export type MergerPriority = "low" | "medium" | "high";
const PRIORITIES: MergerPriority[] = ["low", "medium", "high"];
/** The ways of the sides, if the items go along +x. */
const FRONT: Vec2 = [1, 0],
  BACK: Vec2 = [-1, 0],
  LEFT: Vec2 = [0, -1],
  RIGHT: Vec2 = [0, 1];

const outputs = (rules: Sides<SplitterRule[]>): BeltPort[] => [
  { way: BACK, out: false },
  { way: FRONT, out: true, rules: rules.center },
  { way: RIGHT, out: true, rules: rules.right },
  { way: LEFT, out: true, rules: rules.left },
];
const inputs = (priorities: Sides<MergerPriority>): BeltPort[] => {
  const of = (side?: MergerPriority) => side && { priority: PRIORITIES.indexOf(side) };
  return [
    { way: FRONT, out: true },
    { way: BACK, out: false, ...of(priorities.center) },
    { way: RIGHT, out: false, ...of(priorities.right) },
    { way: LEFT, out: false, ...of(priorities.left) },
  ];
};
const joint = (group: Group, place: Turned, ports: BeltPort[]) => beltJoint(turned(group, place), { ports });

/** A Conveyor Splitter: one input and three outputs. The items go along +x, or as turns says. */
export const splitter = (group: Group, place: Turned = {}) => joint(group, place, outputs({}));
/** A Conveyor Merger: three inputs and one output. The items go along +x, or as turns says. */
export const merger = (group: Group, place: Turned = {}) => joint(group, place, inputs({}));
/** A Smart Splitter, with one rule for each output. A new one lets all through its center, and nothing to its sides. */
export const smartSplitter = (group: Group, { center = "any", left = "none", right = "none", ...place }: Turned & Sides<SplitterRule> = {}) =>
  joint(group, place, outputs({ center: [center], left: [left], right: [right] }));
/** A Programmable Splitter, where each output can have more than one rule. */
export const programmableSplitter = (group: Group, { center = ["any"], left = ["none"], right = ["none"], ...place }: Turned & Sides<SplitterRule[]> = {}) =>
  joint(group, place, outputs({ center, left, right }));
/** A Priority Merger, with a priority for each input. In a new one, all are low. */
export const priorityMerger = (group: Group, { center = "low", left = "low", right = "low", ...place }: Turned & Sides<MergerPriority> = {}) =>
  joint(group, place, inputs({ center, left, right }));

/** A belt that can go to a splitter, away from it or through it, in the direction of its items. */
export interface PortLine extends Pick<BeltPort, "rules" | "priority"> {
  path: Vec3[];
}

/** Two points that are closer than this are the same place. The top of a belt is a little above the place where it joins. */
const SAME = 0.15;

/**
 * The ports of a splitter or a merger where lines meet. A line that starts there with rules, or that ends there with a priority, gives them to its
 * port. The sides without a line have their port too: a merger takes items there, and a splitter sends them out. merges says which of the two it is,
 * because the lines alone do not: with one line in and one out, it can be both.
 */
export function portsAt(at: Vec3, lines: PortLine[], { merges }: { merges: boolean }): BeltPort[] {
  const ports: BeltPort[] = [],
    /** Add the port toward a point, if that is level and somewhere else. */
    add = (to: Vec3, port: Omit<BeltPort, "way">) => {
      const [x, z] = [to[0] - at[0], to[2] - at[2]],
        n = Math.hypot(x, z);
      if (n < SAME || Math.abs(to[1] - at[1]) > SAME) return;
      const way: Vec2 = [x / n, z / n],
        known = ports.find((p) => p.way[0] * way[0] + p.way[1] * way[1] > 0.9);
      if (known) Object.assign(known, port);
      else ports.push({ way, ...port });
    };
  for (const { path, rules, priority } of lines)
    path.slice(1).forEach((q, i) => {
      const p = path[i],
        part = q.map((v, k) => v - p[k]),
        length = Math.hypot(...part);
      if (!length) return;
      const along = Math.min(1, Math.max(0, part.reduce((sum, v, k) => sum + v * (at[k] - p[k]), 0) / length ** 2));
      if (Math.hypot(...part.map((v, k) => p[k] + v * along - at[k])) > SAME) return;
      add(p, { out: false, ...(priority !== undefined && { priority }) });
      add(q, { out: true, ...(rules && { rules }) });
    });
  const [first] = ports,
    inputs = ports.filter((p) => !p.out);
  if (!inputs.length || inputs.length === ports.length) return ports;
  const free = {
    out: !merges,
    // As in a new one: a Smart Splitter lets nothing out there, and a Priority Merger has a low priority.
    ...(ports.some((p) => p.rules) && { rules: ["none" as const] }),
    ...(ports.some((p) => p.priority !== undefined) && { priority: 0 }),
  };
  for (let i = 0, [x, z] = first.way; i < 3; i++) {
    [x, z] = [z, -x];
    if (!ports.some((p) => p.way[0] * x + p.way[1] * z > 0.9)) ports.push({ way: [x, z], ...free });
  }
  return ports;
}
