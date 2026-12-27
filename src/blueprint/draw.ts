import { MAT, PARTS, box, machine, merge, type Model, type Vec3 } from "../model/index.js";
import * as THREE from "three";
import { LAYERS, kindOf, type Kind, type Layer } from "./catalog.js";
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

/** The height at which a wire joins a building, if no wire of the blueprint shows it. */
function wireHeight({ shape: s }: Kind) {
  return s.is === "pole" ? s.h : s.is === "machine" ? s.h * 0.65 : s.is === "box" ? (s.mid ? 0 : s.h) : s.is === "part" ? 8 : 1;
}

function shape(model: Model, layer: THREE.Object3D, g: THREE.Object3D, b: Building, { shape: s }: Kind, moving: boolean) {
  switch (s.is) {
    case "machine":
      return machine(g, { k: s.kind, x: 0, z: 0, w: s.w, l: s.l, h: s.h }, 0);
    case "box":
      return box(g, s.w, s.h, s.l, 0, s.mid ? 0 : s.h / 2, 0, MAT[s.color], 1);
    case "floor":
      return box(g, s.w, s.h, s.l, 0, 0, 0, s.glass ? MAT.glassf : MAT.slab, 1);
    case "wall":
      return box(g, 0.3, s.h, s.w, 0, s.h / 2, 0, s.window ? MAT.glass : MAT.wall, 1);
    case "slope":
      return surface(g, s.corners, s.solid, s.solid ? MAT.slab : MAT.wall);
    case "part":
      return (PARTS[s.name] as (g: THREE.Object3D, x: number, y: number, z: number, ...a: any[]) => void)(g, 0, 0, 0, ...(s.args ?? []));
    case "pole":
      return PARTS.pole(g, 0, 0, 0, s.h);
    case "support": {
      const h = b.length ?? 1;
      box(g, 0.4, Math.max(h, 0.2), 0.4, 0, h / 2, 0, MAT.post);
      return box(g, 0.4, 0.2, 2, 0, h, 0, MAT.post);
    }
    case "beam": {
      const h = b.length ?? 4;
      return box(g, 1, h, 1, 0, h / 2, 0, MAT.iron, 1);
    }
    case "lift": {
      // The start of a lift can be its top.
      const [a, e] = [0, b.top?.[1] ?? 4].sort((x, y) => x - y);
      return model.lift(g, 0, 0, a - 0.5, e + 0.5, { mark: s.mark, moving: true });
    }
    case "belt":
      // The items on a belt are not a part of the group, because that group becomes one part.
      if (b.path && b.path.length > 1) {
        g.updateMatrix();
        const path = b.path.map((p) => V(p).applyMatrix4(g.matrix).toArray() as Vec3);
        model.belt(layer, path, { mark: s.mark, moving });
      }
      return;
    case "pipe":
    case "tube":
      if (b.path && b.path.length > 1) {
        const [r, m] = s.is === "pipe" ? [0.65, MAT.pipe] : [1, MAT.tube],
          line = new THREE.CatmullRomCurve3(b.path.map(V), false, "centripetal");
        g.add(new THREE.Mesh(new THREE.TubeGeometry(line, Math.max(2, b.path.length * 2), r, 12), m));
      }
      return;
    case "rail":
      if (b.path && b.path.length > 1) PARTS.rails(g, b.path);
      return;
  }
}

export interface Drawn {
  /** The group of each layer that has a building. A page can hide one with `visible`. */
  layers: Partial<Record<Layer, THREE.Object3D>>;
  /** The space that the buildings take. */
  size: THREE.Box3;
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
  const moving = buildings.filter((b) => kindOf(b.type).shape.is === "belt").length < MOVING_BELTS,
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
    shape(model, l, g, b, kind, moving);
  }
  // A wire is saved at the place where it joins its second building. That gives the place on each type of building, and thus the first end too.
  const wires = buildings.filter((b) => b.wire),
    joint = new Map<string, THREE.Vector3>(),
    typeOf = new Map(buildings.map((b) => [b.id, b.type]));
  for (const { wire, position } of wires) {
    const at = placed.get(wire![1]);
    if (at) joint.set(typeOf.get(wire![1])!, V(position).applyMatrix4(at.clone().invert()));
  }
  for (const { wire, position } of wires) {
    const at = placed.get(wire![0]);
    if (!at) continue;
    const from = (joint.get(typeOf.get(wire![0])!) ?? new THREE.Vector3(0, wireHeight(kinds.get(wire![0])!), 0)).clone().applyMatrix4(at);
    PARTS.wire(still.power!, from.toArray() as Vec3, position);
  }
  for (const g of Object.values(still)) merge(g);
  const size = new THREE.Box3().setFromObject(model.root);
  return { layers, size };
}

/** The buildings of a blueprint in groups, for a list: the name, how many, the layer, and if this package only guesses their shape. */
export function countBuildings({ buildings }: Blueprint) {
  const groups = new Map<string, Kind & { count: number }>();
  for (const { type } of buildings) {
    const kind = kindOf(type),
      key = kind.layer + kind.name,
      g = groups.get(key) ?? { ...kind, count: 0 };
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
