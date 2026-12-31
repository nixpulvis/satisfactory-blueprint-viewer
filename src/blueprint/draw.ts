import {
  MARK,
  MATERIALS,
  ORIGIN,
  box,
  itemShape,
  liftPath,
  merge,
  modMaterial,
  beltJoint,
  groupAt,
  pipeMaterial,
  type BeltPort,
  type Lift,
  type MaterialName,
  type Model,
  type Vec2,
  type Vec3,
} from "../model/index.js";
import { machine } from "../model/machines.js";
import * as parts from "../model/parts.js";
import type { LiftHead } from "../model/parts.js";
import * as THREE from "three";
import { LADDER_STEP, LAYERS, kindOf, type Kind, type Layer, type PartName, type PartOptions, type PartShape, type PortName, type Shape } from "./catalog.js";
import { idleBelts } from "./idle.js";
import { nameOf } from "./names.js";
import { socket, wiring } from "./power.js";
import type { Blueprint, BuildingData } from "./read.js";

/** A lift of the game is open along its x, and the model draws one that is open along z. */
export const LIFT_TURNS = 1;
/** The model draws the top of a belt this far above its connectors. */
export const BELT_TOP = 0.1;

const V = (p: Vec3) => new THREE.Vector3(...p);
/** Items move on the belts only in a model that has fewer belts than this, because the items of each belt are a part of their own. */
const MOVING_BELTS = 150;

/** A surface over a square of 8 m, from the heights of its corners. */
function surface(g: THREE.Object3D, [a, b, c, d]: [number, number, number, number], solid: boolean, m: THREE.Material) {
  const thick = 0.3,
    low = Math.min(a, b, c, d),
    corner = (h: number, x: number, z: number, up: boolean): Vec3 => [x, up ? h : solid ? low : h - thick, z],
    ring = (up: boolean) => [corner(a, -4, -4, up), corner(b, 4, -4, up), corner(c, 4, 4, up), corner(d, -4, 4, up)],
    [top, under] = [ring(true), ring(false)],
    // The fold goes from -x -z to +x +z, thus the corner pieces have the right shape.
    faces = [
      [top[0], top[2], top[1]],
      [top[0], top[3], top[2]],
      [under[0], under[1], under[2]],
      [under[0], under[2], under[3]],
    ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    faces.push([top[i], top[j], under[j]], [top[i], under[j], under[i]]);
  }
  const q = new THREE.BufferGeometry();
  q.setAttribute("position", new THREE.Float32BufferAttribute(faces.flat(2), 3));
  q.computeVertexNormals();
  g.add(new THREE.Mesh(q, m));
}

/** A catwalk, flat or as a ramp. */
function catwalk(g: THREE.Object3D, { rails, rise }: Extract<Shape, { is: "catwalk" }>) {
  const half = 2,
    // The ramp is as long as its slope, and it starts at the origin.
    end = rise ? Math.hypot(2 * half, rise) / 2 : half,
    deck = new THREE.Group();
  if (rise) {
    deck.position.set(half, rise / 2, 0);
    deck.rotation.z = Math.atan2(rise, 2 * half);
  }
  box(deck, { size: [2 * end, 0.2, 2 * half], at: [0, 0, 0], material: MATERIALS.secondary, edges: true });
  for (const side of rails) {
    const v = side[0] === "-" ? -1 : 1,
      x = v * (end - 0.1),
      z = v * (half - 0.1);
    parts.railing(deck, side[1] === "x" ? { from: [x, 0.1, -half], to: [x, 0.1, half] } : { from: [-end, 0.1, z], to: [end, 0.1, z] });
  }
  g.add(deck);
}

/** The material for the paint of a floor or a beam. The colors that a player makes are not in a blueprint, thus those keep the usual one. */
const painted = (b: BuildingData, usual: MaterialName) => MATERIALS[b.paint === "Concrete" ? "path" : b.paint === "Slot0" ? "primary" : usual];

/** The direction in which a tube leaves an entrance, as the entrance sees it. It is undefined if no tube is there. */
function wayOf(b: BuildingData, tubes: BuildingData[]) {
  const at = V(b.position);
  for (const { position, rotation, path } of tubes) {
    if (!path || path.length < 2) continue;
    const place = (p: Vec3) =>
      V(p)
        .applyQuaternion(new THREE.Quaternion(...rotation))
        .add(V(position));
    for (const [end, next] of [path.slice(0, 2), path.slice(-2).reverse()].map((p) => p.map(place)))
      if (end.distanceTo(at) < 2.5) return next.sub(end).applyQuaternion(new THREE.Quaternion(...b.rotation).invert());
  }
}

/** The buildings that others join or go through. */
export interface Near {
  tubes: BuildingData[];
  floors: BuildingData[];
  byId: Map<string, BuildingData>;
}

/** The two heads of a lift, as the lift sees them. An end in a floor hole has none, because another lift goes on there. */
export function liftHeads(b: BuildingData, mark: number, { byId }: Near): LiftHead[] {
  const top = V(b.top ?? [0, 4, 0]),
    turn = new THREE.Quaternion(...(b.topTurn ?? [0, 0, 0, 1]));
  return [new THREE.Vector3(), top].flatMap((at, i) => {
    if (b.holes?.[i]) return [];
    const way = new THREE.Vector3(1, 0, 0);
    if (i) way.applyQuaternion(turn);
    const to = b.ends?.find((e) => e.name === `ConveyorAny${i}`)?.to,
      other = to && byId.get(to[0]);
    return [{ at: at.toArray(), way: [way.x, way.z], end: at.y * 2 > top.y ? "top" : "bottom", reach: other && reachOf(b, at, way, other), mark }];
  });
}

/** In the game, a lift joins a machine that is up to 3 m away. */
const LONGEST_REACH = 3;
/** How far it is from the axis of a lift to the side of what it joins. */
function reachOf(b: BuildingData, at: THREE.Vector3, way: THREE.Vector3, other: BuildingData) {
  const { shape: s } = kindOf(other.type),
    [w, l] = s.is === "machine" || (s.is === "box" && !s.back) ? [s.w, s.l] : [];
  if (!w || !l) return;
  const turn = new THREE.Quaternion(...b.rotation),
    back = new THREE.Quaternion(...other.rotation).invert(),
    from = at.clone().applyQuaternion(turn).add(V(b.position)).sub(V(other.position)).applyQuaternion(back),
    to = way.clone().applyQuaternion(turn).applyQuaternion(back),
    alongX = Math.abs(to.x) > Math.abs(to.z);
  return Math.min(LONGEST_REACH, Math.abs(alongX ? from.x : from.z) - (alongX ? w : l) / 2);
}

export const nearOf = (buildings: BuildingData[]): Near => ({
  tubes: buildings.filter((b) => kindOf(b.type).shape.is === "tube"),
  floors: buildings.filter((b) => kindOf(b.type).shape.is === "floor"),
  byId: new Map(buildings.map((b) => [b.id, b])),
});

/** The floor that a hole is in: its middle, as the hole sees it, and how thick it is. */
function floorOf(b: BuildingData, floors: BuildingData[]) {
  for (const floor of floors) {
    const { shape: s } = kindOf(floor.type);
    if (s.is !== "floor") continue;
    const [x, y, z] = V(b.position)
      .sub(V(floor.position))
      .applyQuaternion(new THREE.Quaternion(...floor.rotation).invert())
      .toArray();
    if (Math.abs(x) <= s.w / 2 + 0.01 && Math.abs(z) <= s.l / 2 + 0.01 && Math.abs(y) <= s.h / 2 + 0.6) return { middle: -y, thickness: s.h };
  }
}

// The same functions, in a form that tells TypeScript which options belong to which part.
const PART: { [K in PartName]: (g: THREE.Object3D, options?: PartOptions<K>) => void } = parts;
function part<K extends PartName>(g: THREE.Object3D, { name, options }: PartShape<K>) {
  PART[name](g, options);
}

/** The direction of each connection of a splitter or a merger, as in connectorsOf, which does not have all of them. */
const WAYS: Record<PortName, Vec2> = { Input1: [-1, 0], Input2: [0, 1], Input3: [0, -1], Output1: [1, 0], Output2: [0, 1], Output3: [0, -1] };
/** The ports of a splitter or a merger, with what the player set. */
export function portsOf({ type, rules, priorities = [] }: Pick<BuildingData, "type" | "rules" | "priorities">, names: PortName[]): BeltPort[] {
  const smart = /Splitter(Smart|Programmable)$/.test(type),
    first = /MergerPriority$/.test(type);
  return names.map((name) => {
    const port: BeltPort = { way: WAYS[name], out: name.startsWith("Output") };
    if (port.out && smart) {
      // A new splitter lets all through its middle, and nothing to its sides.
      const own = (rules ?? [{ output: "Output1", rule: "any" }]).filter((r) => r.output === name).map((r) => r.rule);
      port.rules = own.length ? own : ["none"];
    }
    if (!port.out && first) port.priority = priorities[+name.slice(-1) - 1] ?? 0;
    return port;
  });
}

/** Draw one building in its own group. A belt and the items of a lift go in the layer, because the items move. */
export function shape(model: Model, layer: THREE.Object3D, g: THREE.Object3D, b: BuildingData, { shape: s }: Kind, moving: { belts: boolean; idle: Set<string> }, near: Near) {
  switch (s.is) {
    case "machine":
      return machine(g, { kind: s.kind, at: ORIGIN, width: s.w, length: s.l, height: s.h });
    case "box":
      if (s.ports) return beltJoint(g, { at: [0, -s.h / 2, 0], ports: portsOf(b, s.ports) });
      if (s.sign && b.text) return parts.sign(g, { width: s.w, height: s.h, text: b.text });
      return box(g, { size: [s.w, s.h, s.l], at: [s.back ? s.w / 2 : 0, s.mid ? 0 : s.h / 2, 0], material: MATERIALS[s.color], edges: true });
    case "blocks":
      for (const [x0, y0, z0, x1, y1, z1, m] of s.list) parts.blocksAt(g)(x0, y0, z0, x1, y1, z1, MATERIALS[m]);
      return;
    case "railing":
      return parts.railing(g, { from: [0, 0, -s.l / 2], to: [0, 0, s.l / 2] });
    case "taper":
      return parts.pillarSupport(g, { at: [0, -s.h / 2, 0], height: s.h, bottomWidth: s.w, topWidth: s.top, material: MATERIALS[s.color] });
    case "catwalk":
      return catwalk(g, s);
    case "floor":
      return box(g, { size: [s.w, s.h, s.l], at: [0, 0, 0], material: s.glass ? MATERIALS.glassFloor : painted(b, "slab"), edges: true });
    case "wall":
      return box(g, { size: [0.3, s.h, s.w], at: [0, s.h / 2, 0], material: s.window ? MATERIALS.glass : MATERIALS.wall, edges: true });
    case "slope":
      return surface(g, s.corners, s.solid, s.solid ? MATERIALS.slab : MATERIALS.wall);
    case "part":
      g.rotateY(((s.turn ?? 0) * Math.PI) / 2);
      return part(g, s);
    case "pole":
      return parts.powerPole(g, { height: s.h });
    case "support": {
      const h = b.length ?? 1;
      box(g, { size: [0.4, Math.max(h, 0.2), 0.4], at: [0, h / 2, 0], material: MATERIALS.post });
      return box(g, { size: [0.4, 0.2, 2], at: [0, h, 0], material: MATERIALS.post });
    }
    case "ladder":
      return parts.ladder(g, { height: b.length ?? LADDER_STEP });
    case "elevator":
      return parts.elevatorShaft(g, { height: b.length ?? 24 });
    case "beam": {
      const l = b.length ?? 4,
        // The color of the parts that a player did not paint: Painted Beams are orange, and metal ones look like metal pillars.
        usual = b.type === "Beam_Concrete" ? "concrete" : b.type === "Beam_Painted" && !b.paint ? "primary" : "secondary";
      return box(g, { size: [l, s.w, s.w], at: [l / 2, 0, 0], material: painted(b, usual), edges: true });
    }
    case "lift": {
      // The start of a lift can be its top.
      const [a, e] = [0, b.top?.[1] ?? 4].sort((x, y) => x - y);
      const heads = liftHeads(b, s.mark, near),
        // The lift ends in its head, or it goes on into the floor.
        past = (end: LiftHead["end"]) => (heads.some((h) => h.end === end) ? 0 : 0.5);
      for (const head of heads) parts.liftHead(g, head);
      const lift: Lift = { at: [0, 0], bottom: a - past("bottom"), top: e + past("top"), down: (b.top?.[1] ?? 4) < 0, mark: s.mark };
      model.lift(groupAt(g, { turns: LIFT_TURNS }), lift);
      if (moving.belts && !moving.idle.has(b.id)) {
        g.updateMatrix();
        model.flow(layer, [liftPath(lift).map((p) => V(p).applyMatrix4(g.matrix).toArray() as Vec3)]);
      }
      return;
    }
    case "belt":
      // The items on a belt are not a part of the group, because that group becomes one part.
      if (b.path && b.path.length > 1) {
        g.updateMatrix();
        const path = b.path.map(([x, y, z]) => new THREE.Vector3(x, y + BELT_TOP, z).applyMatrix4(g.matrix).toArray() as Vec3);
        model.belt(layer, path, { mark: s.mark, moving: moving.belts && !moving.idle.has(b.id) });
      }
      return;
    case "pipe":
    case "tube":
      if (b.path && b.path.length > 1) {
        if (s.is === "tube") return parts.hypertube(g, { points: b.path });
        const path = new THREE.CatmullRomCurve3(b.path.map(V), false, "centripetal");
        g.add(new THREE.Mesh(new THREE.TubeGeometry(path, Math.max(2, b.path.length * 2), 0.65, 12), pipeMaterial(s.mark)));
      }
      return;
    case "hole": {
      const h = new THREE.Group(),
        floor = s.wall ? undefined : floorOf(b, near.floors);
      if (floor) h.position.y = floor.middle;
      if (s.wall) h.rotation.z = Math.PI / 2;
      parts.floorHole(h, { joins: s.joins, thickness: floor?.thickness ?? (s.wall ? 0.3 : (b.length ?? 1)) });
      g.add(h);
      return;
    }
    case "entrance": {
      const h = new THREE.Group(),
        way = wayOf(b, near.tubes);
      if (way) h.lookAt(way);
      parts.hypertubeEntrance(h);
      g.add(h);
      return;
    }
    case "rail":
      if (b.path && b.path.length > 1) parts.railway(g, { points: b.path });
      return;
  }
}

export interface Drawn<B extends BuildingData = BuildingData> {
  /** The group of each layer that has a building. A page can hide one with `visible`. */
  layers: Partial<Record<Layer, THREE.Object3D>>;
  /** The space that the buildings take. */
  size: THREE.Box3;
  /** The building that a line from the camera meets first. A layer that is hidden does not count. */
  pick(ray: THREE.Ray): B | undefined;
  /** Mark the building that a person points at, or the one that they chose. Without a building, the mark goes away. */
  mark(how: "hover" | "chosen", building?: BuildingData): void;
  /** The power lines that go through a building, each with the first building that is in its way. */
  crossings(): { wire: B; building: B }[];
}

/** Draw one building in a group, without what joins it. moving says if items move on it. */
export function drawBuilding(model: Model, group: THREE.Object3D, b: BuildingData, { moving = true }: { moving?: boolean } = {}): THREE.Group {
  const all = new THREE.Group(),
    g = new THREE.Group();
  g.position.set(...b.position);
  g.quaternion.set(...b.rotation);
  g.scale.set(...b.scale);
  group.add(all.add(g));
  shape(model, all, g, b, kindOf(b.type), { belts: moving, idle: new Set() }, nearOf([b]));
  // The ends of a power line are places in the factory, as in the file.
  if (b.line) parts.wire(all, { from: b.line[0], to: b.line[1] });
  if (b.mod)
    all.traverse((o) => {
      if (o instanceof THREE.Mesh) o.material = modMaterial(b.mod!);
    });
  return all;
}

/** The end of a power line is in the connector of its building, thus this much of it does not count as a crossing. */
const IN_CONNECTOR = 0.6;

/** Draw a blueprint in a model. */
export function drawBlueprint(model: Model, { buildings }: Blueprint): Drawn {
  const layers: Drawn["layers"] = {},
    still: Partial<Record<Layer, THREE.Object3D>> = {},
    layer = (name: Layer) => {
      if (!layers[name]) {
        layers[name] = new THREE.Group();
        still[name] = new THREE.Group();
        model.root.add(layers[name].add(still[name]!));
      }
      return layers[name];
    };
  const moving = { belts: buildings.filter((b) => kindOf(b.type).shape.is === "belt").length < MOVING_BELTS, idle: idleBelts(buildings) },
    near = nearOf(buildings),
    // The parts of each building, which the merge below leaves as they were.
    solids: { building: BuildingData; layer: Layer; parts: THREE.Mesh[] }[] = [],
    solid = (building: BuildingData, layer: Layer, groups: THREE.Object3D[]) => {
      const parts: THREE.Mesh[] = [];
      for (const g of groups)
        g.traverse((o) => {
          if (o instanceof THREE.Mesh && o.geometry !== itemShape) parts.push(o);
        });
      solids.push({ building, layer, parts });
    },
    placed = new Map(buildings.map((b) => [b.id, new THREE.Matrix4().compose(V(b.position), new THREE.Quaternion(...b.rotation), V(b.scale))])),
    power = wiring(buildings, placed);
  for (const b of buildings) {
    const kind = kindOf(b.type),
      l = layer(kind.layer),
      g = new THREE.Group();
    g.position.set(...b.position);
    g.quaternion.set(...b.rotation);
    g.scale.set(...b.scale);
    still[kind.layer]!.add(g);
    // A belt is in the layer itself, and not in the group of the building.
    const others = l.children.length;
    shape(model, l, g, b, kind, moving, near);
    const joints = power.joints.get(b.id);
    if (joints) g.add(...joints.map((p) => socket(g, p)));
    solid(b, kind.layer, [g, ...l.children.slice(others)]);
    if (b.mod) for (const o of solids.at(-1)!.parts) o.material = modMaterial(b.mod);
  }
  const hang = (b: BuildingData, from: Vec3, to: Vec3) => {
    const g = new THREE.Group(),
      thick = new THREE.Group();
    parts.wire(g, { from, to });
    still.power!.add(g);
    // A wire is too thin to point at, thus a thicker one that nobody sees takes its place for that.
    parts.wire(thick, { from, to, radius: 0.3 });
    solid(b, "power", [thick]);
  };
  for (const [b, [from, to]] of power.ends) hang(b, from.toArray(), to.toArray());
  for (const g of Object.values(still)) merge(g);
  const size = new THREE.Box3().setFromObject(model.root);
  for (const { parts } of solids) for (const o of parts) o.updateWorldMatrix(true, false);

  const caster = new THREE.Raycaster();
  const pick = (ray: THREE.Ray) => {
    caster.ray.copy(ray);
    caster.far = Infinity;
    const hits = solids
      .filter((s) => layers[s.layer]!.visible)
      .flatMap((s) => {
        const [hit] = caster.intersectObjects(s.parts, false);
        return hit ? [{ ...s, distance: hit.distance }] : [];
      })
      .sort((a, b) => a.distance - b.distance);
    // A person sees through the walls and the roofs, and means the machine behind them. A wall counts if there is only a floor or a wall behind it.
    const inside = hits[0]?.layer === "walls" ? hits.find((h) => h.layer !== "walls") : undefined;
    return (inside && inside.layer !== "floors" ? inside : hits[0])?.building;
  };

  const marks: Partial<Record<"hover" | "chosen", THREE.Group>> = {};
  const mark: Drawn["mark"] = (how, building) => {
    const old = marks[how];
    // The mark uses the shapes of the building, thus they leave only the memory of the graphics card.
    old?.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    old?.removeFromParent();
    delete marks[how];
    const found = building && solids.filter((s) => s.building === building);
    if (!found?.length) return;
    const g = (marks[how] = new THREE.Group()),
      add = (o: THREE.Object3D, at: THREE.Matrix4) => {
        o.matrixAutoUpdate = false;
        o.matrix.copy(at);
        o.renderOrder = 2;
        g.add(o);
      };
    for (const { parts } of found)
      for (const { geometry, matrixWorld } of parts) {
        add(new THREE.Mesh(geometry, MARK[how]), matrixWorld);
        if (how === "chosen") add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 40), MARK.edge), matrixWorld);
      }
    model.root.add(g);
  };

  const crossings: Drawn["crossings"] = () =>
    [...power.ends].flatMap(([wire, ends]) => {
      const [from, to] = ends.map((p) => p.toArray()),
        points = parts.wireCurve({ from, to }).getPoints(40),
        near = new THREE.Box3().setFromPoints(points),
        others = solids.filter((s) => !s.building.wire).map((s) => ({ ...s, parts: s.parts.filter((o) => near.intersectsBox(new THREE.Box3().setFromObject(o))) })),
        // Both ways, because a line can start in a building and come out of it.
        steps = points.slice(1).flatMap((p, i) => [
          [points[i], p],
          [p, points[i]],
        ]);
      for (const [a, b] of steps) {
        caster.set(a, b.clone().sub(a).normalize());
        caster.far = a.distanceTo(b);
        for (const { building, parts } of others) {
          const joint = ends[wire.wire!.indexOf(building.id)],
            [hit] = caster.intersectObjects(parts, false).filter(({ point }) => !joint || point.distanceTo(joint) > IN_CONNECTOR);
          if (hit) return [{ wire, building }];
        }
      }
      return [];
    });
  return { layers, size, pick, mark, crossings };
}

/** The buildings of a blueprint in groups, for a list: the name, how many, the layer, and if this package only guesses their shape. */
export function countBuildings({ buildings }: Blueprint) {
  const groups = new Map<string, Kind & { count: number; mod?: string }>();
  for (const { type, mod } of buildings) {
    const kind = kindOf(type),
      key = [kind.layer, kind.name, mod].join(),
      g = groups.get(key) ?? { ...kind, count: 0, ...(mod && { mod }) };
    g.count++;
    groups.set(key, g);
  }
  const order = Object.keys(LAYERS);
  return [...groups.values()].sort((a, b) => order.indexOf(a.layer) - order.indexOf(b.layer) || b.count - a.count);
}

/** What the machines make: the names of the recipe and the machine, and how many. */
export function countRecipes({ buildings }: Blueprint) {
  const groups = new Map<string, { recipe: string; machine: string; count: number; clock?: number }>();
  for (const { type, recipe, clock } of buildings) {
    if (!recipe) continue;
    const machine = kindOf(type).name,
      key = [recipe, machine, clock].join(),
      g = groups.get(key) ?? { recipe: nameOf(recipe), machine, count: 0, clock };
    g.count++;
    groups.set(key, g);
  }
  return [...groups.values()].sort((a, b) => b.count - a.count);
}
