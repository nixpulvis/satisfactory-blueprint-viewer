import { MARK, MAT, ORIGIN, box, itemShape, machine, merge, modMaterial, type MaterialName, type Model, type Vec3 } from "../model/index.js";
import * as parts from "../model/parts.js";
import * as THREE from "three";
import { LAYERS, kindOf, type Kind, type Layer, type PartName, type PartOptions, type PartShape } from "./catalog.js";
import { idleBelts } from "./idle.js";
import type { Blueprint, Building } from "./read.js";

const V = (p: Vec3) => new THREE.Vector3(...p);
/** Items move on the belts only in a model that has fewer belts than this, because each item is a part of its own. */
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

/** Where a wire joins a building, if the file does not say it. */
function jointOf({ shape: s, joint }: Kind): Vec3 {
  if (joint) return joint;
  const h = s.is === "pole" ? s.h : s.is === "machine" ? s.h * 0.65 : s.is === "box" ? (s.mid ? 0 : s.h) : s.is === "blocks" ? s.h : s.is === "part" ? 8 : 1;
  return [0, h, 0];
}

/** A cable between two points. A cable hangs down more if its ends are farther apart, and one that goes straight up does not hang. */
function cable(g: THREE.Object3D, a: Vec3, b: Vec3, radius = 0.08) {
  const [from, to] = [V(a), V(b)],
    flat = Math.hypot(b[0] - a[0], b[2] - a[2]),
    middle = from.clone().add(to).divideScalar(2);
  if (from.distanceTo(to) < 0.01) return;
  middle.y -= Math.min(3, flat * 0.08);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(from, middle, to), 12, radius, 5), MAT.path));
}

/** The material for the paint of a floor or a beam. The colors that a player makes are not in a blueprint, thus those keep the usual one. */
const painted = (b: Building, usual: MaterialName) => MAT[b.paint === "Concrete" ? "path" : b.paint === "Slot0" ? "orange" : usual];

/** The direction in which a tube leaves an entrance, as the entrance sees it. It is undefined if no tube is there. */
function wayOf(b: Building, tubes: Building[]) {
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
interface Near {
  tubes: Building[];
  floors: Building[];
}

/** The floor that a hole is in: its middle, as the hole sees it, and how thick it is. */
function floorOf(b: Building, floors: Building[]) {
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

function shape(model: Model, layer: THREE.Object3D, g: THREE.Object3D, b: Building, { shape: s }: Kind, moving: { belts: boolean; idle: Set<string> }, near: Near) {
  switch (s.is) {
    case "machine":
      return machine(g, { kind: s.kind, at: ORIGIN, width: s.w, length: s.l, height: s.h });
    case "box":
      return box(g, { size: [s.w, s.h, s.l], at: [s.back ? s.w / 2 : 0, s.mid ? 0 : s.h / 2, 0], material: MAT[s.color], edges: true });
    case "blocks":
      for (const [x0, y0, z0, x1, y1, z1, m] of s.list)
        box(g, { size: [x1 - x0, y1 - y0, z1 - z0], at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], material: MAT[m], edges: true });
      return;
    case "railing":
      return parts.railing(g, { from: [0, 0, -s.l / 2], to: [0, 0, s.l / 2] });
    case "floor":
      return box(g, { size: [s.w, s.h, s.l], at: [0, 0, 0], material: s.glass ? MAT.glassFloor : painted(b, "slab"), edges: true });
    case "wall":
      return box(g, { size: [0.3, s.h, s.w], at: [0, s.h / 2, 0], material: s.window ? MAT.glass : MAT.wall, edges: true });
    case "slope":
      return surface(g, s.corners, s.solid, s.solid ? MAT.slab : MAT.wall);
    case "part":
      g.rotateY(((s.turn ?? 0) * Math.PI) / 2);
      return part(g, s);
    case "pole":
      return parts.powerPole(g, { height: s.h });
    case "support": {
      const h = b.length ?? 1;
      box(g, { size: [0.4, Math.max(h, 0.2), 0.4], at: [0, h / 2, 0], material: MAT.post });
      return box(g, { size: [0.4, 0.2, 2], at: [0, h, 0], material: MAT.post });
    }
    case "beam": {
      const l = b.length ?? 4;
      return box(g, { size: [l, s.w, s.w], at: [l / 2, 0, 0], material: painted(b, "iron"), edges: true });
    }
    case "lift": {
      // The start of a lift can be its top.
      const [a, e] = [0, b.top?.[1] ?? 4].sort((x, y) => x - y);
      return model.lift(g, { at: [0, 0], bottom: a - 0.5, top: e + 0.5, mark: s.mark, moving: !moving.idle.has(b.id) });
    }
    case "belt":
      // The items on a belt are not a part of the group, because that group becomes one part.
      if (b.path && b.path.length > 1) {
        g.updateMatrix();
        const path = b.path.map((p) => V(p).applyMatrix4(g.matrix).toArray() as Vec3);
        model.belt(layer, path, { mark: s.mark, moving: moving.belts && !moving.idle.has(b.id) });
      }
      return;
    case "pipe":
    case "tube":
      if (b.path && b.path.length > 1) {
        const path = new THREE.CatmullRomCurve3(b.path.map(V), false, "centripetal");
        if (s.is === "tube") parts.hypertube(g, { points: b.path, path });
        else g.add(new THREE.Mesh(new THREE.TubeGeometry(path, Math.max(2, b.path.length * 2), 0.65, 12), MAT.pipe));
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

export interface Drawn {
  /** The group of each layer that has a building. A page can hide one with `visible`. */
  layers: Partial<Record<Layer, THREE.Object3D>>;
  /** The space that the buildings take. */
  size: THREE.Box3;
  /** The building that a line from the camera meets first. A layer that is hidden does not count. */
  pick(ray: THREE.Ray): Building | undefined;
  /** Mark the building that a person points at, or the one that they chose. Without a building, the mark goes away. */
  mark(how: "hover" | "chosen", building?: Building): void;
}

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
    near: Near = {
      tubes: buildings.filter((b) => kindOf(b.type).shape.is === "tube"),
      floors: buildings.filter((b) => kindOf(b.type).shape.is === "floor"),
    },
    // The parts of each building, which the merge below leaves as they were.
    solids: { building: Building; layer: Layer; parts: THREE.Mesh[] }[] = [],
    solid = (building: Building, layer: Layer, groups: THREE.Object3D[]) => {
      const parts: THREE.Mesh[] = [];
      for (const g of groups)
        g.traverse((o) => {
          if (o instanceof THREE.Mesh && o.geometry !== itemShape) parts.push(o);
        });
      solids.push({ building, layer, parts });
    },
    placed = new Map<string, THREE.Matrix4>(),
    kinds = new Map<string, Kind>();
  for (const b of buildings) {
    const kind = kindOf(b.type),
      l = layer(kind.layer),
      g = new THREE.Group();
    g.position.set(...b.position);
    g.quaternion.set(...b.rotation);
    g.scale.set(...b.scale);
    g.updateMatrix();
    placed.set(b.id, g.matrix.clone());
    kinds.set(b.id, kind);
    still[kind.layer]!.add(g);
    // A belt is in the layer itself, and not in the group of the building.
    const others = l.children.length;
    shape(model, l, g, b, kind, moving, near);
    solid(b, kind.layer, [g, ...l.children.slice(others)]);
    if (b.mod) for (const o of solids.at(-1)!.parts) o.material = modMaterial(b.mod);
  }
  // Most files have both ends of a wire. If not, a wire is at the place where it joins its second building. That gives the place on each type of building, and thus the first end too.
  const wires = buildings.filter((b) => b.wire),
    joint = new Map<string, THREE.Vector3>(),
    typeOf = new Map(buildings.map((b) => [b.id, b.type]));
  for (const { wire, position } of wires) {
    const at = placed.get(wire![1]);
    if (at) joint.set(typeOf.get(wire![1])!, V(position).applyMatrix4(at.clone().invert()));
  }
  const hang = (b: Building, from: Vec3, to: Vec3) => {
    const g = new THREE.Group(),
      thick = new THREE.Group();
    cable(g, from, to);
    still.power!.add(g);
    // A wire is too thin to point at, thus a thicker one that nobody sees takes its place for that.
    cable(thick, from, to, 0.3);
    solid(b, "power", [thick]);
  };
  for (const b of wires) {
    const { wire, position, line } = b;
    const at = placed.get(wire![0]);
    if (line) {
      hang(b, ...line);
      continue;
    }
    if (!at) continue;
    const from = (joint.get(typeOf.get(wire![0])!) ?? V(jointOf(kinds.get(wire![0])!))).clone().applyMatrix4(at);
    hang(b, from.toArray() as Vec3, position);
  }
  for (const g of Object.values(still)) merge(g);
  const size = new THREE.Box3().setFromObject(model.root);
  for (const { parts } of solids) for (const o of parts) o.updateWorldMatrix(true, false);

  const caster = new THREE.Raycaster();
  caster.far = Infinity;
  const pick = (ray: THREE.Ray) => {
    caster.ray.copy(ray);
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
  return { layers, size, pick, mark };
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

/** What the machines make: the recipe, the machine and how many. */
export function countRecipes({ buildings }: Blueprint) {
  const groups = new Map<string, { recipe: string; machine: string; count: number; clock?: number }>();
  for (const { type, recipe, clock } of buildings) {
    if (!recipe) continue;
    const machine = kindOf(type).name,
      key = [recipe, machine, clock].join(),
      g = groups.get(key) ?? { recipe, machine, count: 0, clock };
    g.count++;
    groups.set(key, g);
  }
  return [...groups.values()].sort((a, b) => b.count - a.count);
}
